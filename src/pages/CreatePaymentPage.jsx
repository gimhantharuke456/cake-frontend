import React, { useState, useEffect } from "react";
import { paymentApi } from "@/api/paymentApi";
import { orderApi } from "@/api/orderApi";
import { CreditCard, CheckCircle, AlertCircle } from "lucide-react";

const CreatePaymentPage = () => {
  const [orderId, setOrderId] = useState("");
  const [customerId, setCustomerId] = useState("");
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [paymentData, setPaymentData] = useState({
    paymentMethod: "",
    amount: 0,
    currency: "LKR",
    paymentStatus: "Pending",
  });
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const orderIdFromUrl = urlParams.get("orderId");
    const customerIdFromStorage = localStorage.getItem("userId");

    if (orderIdFromUrl) {
      setOrderId(orderIdFromUrl);
    }
    if (customerIdFromStorage) {
      setCustomerId(customerIdFromStorage);
    }

    if (orderIdFromUrl) {
      fetchOrder(orderIdFromUrl);
    }
  }, []);

  const fetchOrder = async (id) => {
    try {
      const orderData = await orderApi.getOrderById(id);
      setOrder(orderData);
      setPaymentData((prev) => ({
        ...prev,
        amount: orderData.totalPrice,
      }));
    } catch (error) {
      console.error(error);
      setError("Failed to fetch order details");
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentMethodChange = (method) => {
    setPaymentData((prev) => ({
      ...prev,
      paymentMethod: method,
    }));
  };

  const handlePayment = async () => {
    if (!paymentData.paymentMethod) {
      setError("Please select a payment method");
      return;
    }

    setPaymentLoading(true);
    setError("");

    try {
      const transactionData = {
        orderId: orderId,
        customerId: customerId,
        paymentMethod: paymentData.paymentMethod,
        amount: paymentData.amount,
        currency: paymentData.currency,
        paymentStatus: "Completed",
      };

      await paymentApi.createTransaction(transactionData);
      setPaymentSuccess(true);
    } catch (error) {
      console.error(error);
      setError("Payment failed. Please try again.");
    } finally {
      setPaymentLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-blue-600 rounded-full animate-pulse"></div>
          <div className="w-4 h-4 bg-blue-600 rounded-full animate-pulse animation-delay-200"></div>
          <div className="w-4 h-4 bg-blue-600 rounded-full animate-pulse animation-delay-400"></div>
        </div>
      </div>
    );
  }

  if (paymentSuccess) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 text-center">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Payment Successful!
          </h1>
          <p className="text-gray-600 mb-6">
            Your payment has been processed successfully.
          </p>
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <p className="text-sm text-gray-600">
              Order ID: #{orderId.slice(-8).toUpperCase()}
            </p>
            <p className="text-lg font-semibold text-gray-900">
              Amount Paid: LKR {paymentData.amount}
            </p>
          </div>
          <button
            onClick={() => (window.location.href = "/orders")}
            className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
          >
            View My Orders
          </button>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Order Not Found
          </h1>
          <p className="text-gray-600">
            The order you're trying to pay for could not be found.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="bg-blue-600 px-6 py-4">
            <h1 className="text-2xl font-bold text-white flex items-center">
              <CreditCard className="w-6 h-6 mr-2" />
              Complete Payment
            </h1>
          </div>

          <div className="p-6">
            {/* Order Summary */}
            <div className="mb-8">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Order Summary
              </h2>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-600">Order ID:</span>
                  <span className="font-medium">
                    #{orderId.slice(-8).toUpperCase()}
                  </span>
                </div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-600">Cake Type:</span>
                  <span className="font-medium capitalize">
                    {order.cakeType} Cake
                  </span>
                </div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-600">Flavor:</span>
                  <span className="font-medium capitalize">{order.flavor}</span>
                </div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-600">Size:</span>
                  <span className="font-medium capitalize">{order.size}</span>
                </div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-600">Theme:</span>
                  <span className="font-medium capitalize">{order.theme}</span>
                </div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-600">Delivery Method:</span>
                  <span className="font-medium">{order.deliveryMethod}</span>
                </div>
                <hr className="my-3" />
                <div className="flex justify-between items-center">
                  <span className="text-lg font-bold text-gray-900">
                    Total Amount:
                  </span>
                  <span className="text-lg font-bold text-blue-600">
                    LKR {order.totalPrice}
                  </span>
                </div>
              </div>
            </div>

            {/* Payment Method Selection */}
            <div className="mb-8">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Select Payment Method
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div
                  onClick={() => handlePaymentMethodChange("Visa")}
                  className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
                    paymentData.paymentMethod === "Visa"
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="flex items-center justify-center">
                    <div className="text-center">
                      <div className="w-12 h-8 bg-blue-600 rounded text-white flex items-center justify-center text-sm font-bold mb-2">
                        VISA
                      </div>
                      <span className="text-sm font-medium">Visa Card</span>
                    </div>
                  </div>
                </div>

                <div
                  onClick={() => handlePaymentMethodChange("MasterCard")}
                  className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
                    paymentData.paymentMethod === "MasterCard"
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="flex items-center justify-center">
                    <div className="text-center">
                      <div className="w-12 h-8 bg-red-500 rounded text-white flex items-center justify-center text-sm font-bold mb-2">
                        MC
                      </div>
                      <span className="text-sm font-medium">MasterCard</span>
                    </div>
                  </div>
                </div>

                <div
                  onClick={() => handlePaymentMethodChange("PayPal")}
                  className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
                    paymentData.paymentMethod === "PayPal"
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="flex items-center justify-center">
                    <div className="text-center">
                      <div className="w-12 h-8 bg-blue-800 rounded text-white flex items-center justify-center text-xs font-bold mb-2">
                        PP
                      </div>
                      <span className="text-sm font-medium">PayPal</span>
                    </div>
                  </div>
                </div>

                <div
                  onClick={() => handlePaymentMethodChange("Cash")}
                  className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
                    paymentData.paymentMethod === "Cash"
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="flex items-center justify-center">
                    <div className="text-center">
                      <div className="w-12 h-8 bg-green-600 rounded text-white flex items-center justify-center text-xs font-bold mb-2">
                        CASH
                      </div>
                      <span className="text-sm font-medium">Cash Payment</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-center">
                  <AlertCircle className="w-5 h-5 text-red-500 mr-2" />
                  <span className="text-red-700">{error}</span>
                </div>
              </div>
            )}

            {/* Payment Button */}
            <button
              onClick={handlePayment}
              disabled={paymentLoading || !paymentData.paymentMethod}
              className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
            >
              {paymentLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  Processing Payment...
                </>
              ) : (
                <>
                  <CreditCard className="w-5 h-5 mr-2" />
                  Pay LKR {order.totalPrice}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreatePaymentPage;
