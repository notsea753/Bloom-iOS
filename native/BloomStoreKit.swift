import Foundation
import Capacitor
import StoreKit

@objc(BloomStoreKitPlugin)
public class BloomStoreKitPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "BloomStoreKitPlugin"
    public let jsName = "BloomStoreKit"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "status", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "product", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "purchase", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "restore", returnType: CAPPluginReturnPromise)
    ]
    private let productID = "com.gncsmn.bloom.unlimitedhelp"
    private var updates: Task<Void, Never>?

    public override func load() {
        updates = Task { [weak self] in
            for await result in Transaction.updates {
                guard let self = self else { return }
                if case .verified(let transaction) = result,
                   transaction.productID == self.productID {
                    await transaction.finish()
                    let active = await self.entitled()
                    self.notifyListeners("entitlementChanged", data: ["active": active])
                }
            }
        }
    }
    deinit { updates?.cancel() }

    private func entitled() async -> Bool {
        for await result in Transaction.currentEntitlements {
            if case .verified(let transaction) = result,
               transaction.productID == productID,
               transaction.revocationDate == nil {
                return true
            }
        }
        return false
    }

    @objc public func status(_ call: CAPPluginCall) {
        Task { call.resolve(["active": await entitled()]) }
    }
    @objc public func product(_ call: CAPPluginCall) {
        Task {
            do {
                guard let product = try await Product.products(for: [productID]).first else {
                    call.resolve(["available": false]); return
                }
                call.resolve(["available": true, "price": product.displayPrice,
                              "name": product.displayName])
            } catch { call.reject(error.localizedDescription) }
        }
    }
    @objc public func purchase(_ call: CAPPluginCall) {
        Task { @MainActor in
            do {
                guard let product = try await Product.products(for: [productID]).first else {
                    call.reject("Product unavailable"); return
                }
                switch try await product.purchase() {
                case .success(let result):
                    guard case .verified(let transaction) = result,
                          transaction.productID == productID else {
                        call.reject("Transaction verification failed"); return
                    }
                    await transaction.finish()
                    call.resolve(["active": await entitled(), "state": "success"])
                case .pending:
                    call.resolve(["active": await entitled(), "state": "pending"])
                case .userCancelled:
                    call.resolve(["active": await entitled(), "state": "cancelled"])
                @unknown default:
                    call.reject("Unknown purchase result")
                }
            } catch { call.reject(error.localizedDescription) }
        }
    }
    @objc public func restore(_ call: CAPPluginCall) {
        Task { @MainActor in
            do {
                try await AppStore.sync()
                call.resolve(["active": await entitled()])
            } catch { call.reject(error.localizedDescription) }
        }
    }
}
