import UIKit
import WebKit
import GameKit

/// 게임 화면. 게임 파일은 모두 앱 안에 들어 있고, 인터넷 없이 실행된다.
final class GameViewController: UIViewController, WKScriptMessageHandler, WKNavigationDelegate, WKUIDelegate {
    private static let saveKey = "bigwave.save"
    private static let sea = UIColor(red: 0.024, green: 0.133, blue: 0.18, alpha: 1)

    private var webView: WKWebView!
    private let light = UIImpactFeedbackGenerator(style: .light)
    private let soft = UIImpactFeedbackGenerator(style: .soft)
    private let rigid = UIImpactFeedbackGenerator(style: .rigid)
    private let medium = UIImpactFeedbackGenerator(style: .medium)
    private let heavy = UIImpactFeedbackGenerator(style: .heavy)
    private let selection = UISelectionFeedbackGenerator()
    private let notice = UINotificationFeedbackGenerator()

    override var prefersStatusBarHidden: Bool { true }
    override var prefersHomeIndicatorAutoHidden: Bool { false }
    override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { .all }
    override var supportedInterfaceOrientations: UIInterfaceOrientationMask { .allButUpsideDown }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = Self.sea

        let config = WKWebViewConfiguration()
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []
        config.setURLSchemeHandler(BundleSchemeHandler(), forURLScheme: BundleSchemeHandler.scheme)
        config.userContentController.add(WeakHandler(self), name: "bw")
        config.userContentController.addUserScript(
            WKUserScript(source: bootScript(), injectionTime: .atDocumentStart, forMainFrameOnly: true))

        let web = WKWebView(frame: view.bounds, configuration: config)
        web.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        web.isOpaque = false
        web.backgroundColor = Self.sea
        web.scrollView.backgroundColor = Self.sea
        web.scrollView.isScrollEnabled = false
        web.scrollView.bounces = false
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.allowsLinkPreview = false
        web.navigationDelegate = self
        web.uiDelegate = self
        view.addSubview(web)
        webView = web
        web.load(URLRequest(url: BundleSchemeHandler.home))
    }

    /// 저장된 기록을 게임이 시작되기 전에 넘겨준다.
    private func bootScript() -> String {
        let info: [String: Any] = [
            "save": UserDefaults.standard.string(forKey: Self.saveKey) ?? "",
            "auto": ProcessInfo.processInfo.arguments.contains("-autoplay"),
        ]
        guard let data = try? JSONSerialization.data(withJSONObject: info),
              let json = String(data: data, encoding: .utf8) else { return "window.__BW={};" }
        return "window.__BW=\(json);"
    }

    // MARK: - 게임에서 오는 요청

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let body = message.body as? [String: Any], let type = body["t"] as? String else { return }
        switch type {
        case "haptic":
            playHaptic(body["k"] as? String ?? "")
        case "save":
            UserDefaults.standard.set(body["v"] as? String ?? "", forKey: Self.saveKey)
        case "ready":
            signIn()
        case "score":
            if let id = body["id"] as? String, let value = body["v"] as? NSNumber {
                submit(score: value.intValue, to: id)
            }
        case "ach":
            if let id = body["id"] as? String { unlock(id) }
        case "board":
            showLeaderboards()
        case "share":
            shareCard(body["img"] as? String ?? "", text: body["text"] as? String ?? "")
        default:
            break
        }
    }

    private func playHaptic(_ kind: String) {
        switch kind {
        case "light": light.impactOccurred(intensity: 0.7)
        case "soft": soft.impactOccurred()
        case "rigid": rigid.impactOccurred()
        case "medium": medium.impactOccurred()
        case "heavy": heavy.impactOccurred()
        case "select": selection.selectionChanged()
        case "success": notice.notificationOccurred(.success)
        case "warning": notice.notificationOccurred(.warning)
        default: break
        }
    }

    // MARK: - 게임센터

    private func signIn() {
        if ProcessInfo.processInfo.arguments.contains("-nogamecenter") { return }
        GKLocalPlayer.local.authenticateHandler = { [weak self] controller, _ in
            if let controller = controller { self?.present(controller, animated: true) }
        }
    }

    private func submit(score: Int, to board: String) {
        guard GKLocalPlayer.local.isAuthenticated, score > 0 else { return }
        GKLeaderboard.submitScore(score, context: 0, player: GKLocalPlayer.local,
                                  leaderboardIDs: [board]) { _ in }
    }

    private func unlock(_ id: String) {
        guard GKLocalPlayer.local.isAuthenticated else { return }
        let achievement = GKAchievement(identifier: id)
        achievement.percentComplete = 100
        achievement.showsCompletionBanner = false
        GKAchievement.report([achievement]) { _ in }
    }

    private func showLeaderboards() {
        guard GKLocalPlayer.local.isAuthenticated else {
            let alert = UIAlertController(title: "게임센터에 로그인해 주세요",
                                          message: "아이폰 설정에서 게임센터를 켜면 순위표를 볼 수 있어요.",
                                          preferredStyle: .alert)
            alert.addAction(UIAlertAction(title: "확인", style: .default))
            present(alert, animated: true)
            return
        }
        GKAccessPoint.shared.trigger(state: .leaderboards) { }
    }

    // MARK: - 점수 카드 공유

    private func shareCard(_ dataURL: String, text: String) {
        // 점수 카드는 그림과 글, 도전장은 글과 주소만 보낸다
        var items: [Any] = []
        if let comma = dataURL.firstIndex(of: ","),
           let data = Data(base64Encoded: String(dataURL[dataURL.index(after: comma)...])),
           let image = UIImage(data: data) { items.append(image) }
        if !text.isEmpty { items.append(text) }
        guard !items.isEmpty else { return }
        let sheet = UIActivityViewController(activityItems: items, applicationActivities: nil)
        sheet.popoverPresentationController?.sourceView = view
        sheet.popoverPresentationController?.sourceRect = CGRect(x: view.bounds.midX, y: view.bounds.midY, width: 1, height: 1)
        present(sheet, animated: true)
    }

    // MARK: - 바깥 링크는 사파리로, 게임 화면이 꺼지면 다시 켜기

    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let url = navigationAction.request.url else { return decisionHandler(.cancel) }
        if url.scheme == "https" {
            UIApplication.shared.open(url)
            return decisionHandler(.cancel)
        }
        decisionHandler(url.scheme == BundleSchemeHandler.scheme || url.scheme == "about" ? .allow : .cancel)
    }

    func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration,
                 for navigationAction: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        if let page = navigationAction.request.url?.lastPathComponent, page.hasSuffix(".html"),
           let url = URL(string: "https://yunsub2002.github.io/yscom180204190724/surf/\(page)") {
            UIApplication.shared.open(url)
        }
        return nil
    }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        webView.configuration.userContentController.removeAllUserScripts()
        webView.configuration.userContentController.addUserScript(
            WKUserScript(source: bootScript(), injectionTime: .atDocumentStart, forMainFrameOnly: true))
        webView.load(URLRequest(url: BundleSchemeHandler.home))
    }
}

/// 메시지 처리기가 화면을 붙잡고 있지 않게 하는 약한 연결
private final class WeakHandler: NSObject, WKScriptMessageHandler {
    weak var target: WKScriptMessageHandler?
    init(_ target: WKScriptMessageHandler) { self.target = target }
    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        target?.userContentController(controller, didReceive: message)
    }
}

/// 앱 안의 게임 파일을 읽어 주는 주소 처리기 (game://app/...)
final class BundleSchemeHandler: NSObject, WKURLSchemeHandler {
    static let scheme = "game"
    static let home = URL(string: "game://app/index.html")!
    private let root = Bundle.main.bundleURL.appendingPathComponent("web", isDirectory: true).standardizedFileURL
    private let types = ["html": "text/html; charset=utf-8", "js": "text/javascript; charset=utf-8",
                         "webmanifest": "application/manifest+json", "png": "image/png", "woff2": "font/woff2"]

    func webView(_ webView: WKWebView, start task: WKURLSchemeTask) {
        guard let url = task.request.url else {
            task.didFailWithError(URLError(.badURL))
            return
        }
        let file = root.appendingPathComponent(url.path).standardizedFileURL
        guard file.path.hasPrefix(root.path), let data = try? Data(contentsOf: file) else {
            task.didFailWithError(URLError(.fileDoesNotExist))
            return
        }
        let headers = ["Content-Type": types[file.pathExtension] ?? "application/octet-stream",
                       "Content-Length": String(data.count), "Cache-Control": "no-cache"]
        guard let response = HTTPURLResponse(url: url, statusCode: 200, httpVersion: "HTTP/1.1", headerFields: headers) else {
            task.didFailWithError(URLError(.badServerResponse))
            return
        }
        task.didReceive(response)
        task.didReceive(data)
        task.didFinish()
    }

    func webView(_ webView: WKWebView, stop task: WKURLSchemeTask) { }
}
