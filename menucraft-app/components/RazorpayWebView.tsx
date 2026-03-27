import React from 'react';
import { Modal, View, TouchableOpacity, Text, StyleSheet, SafeAreaView } from 'react-native';
import { WebView } from 'react-native-webview';

interface RazorpayWebViewProps {
    visible: boolean;
    options: {
        key: string;
        amount: number;
        currency: string;
        name: string;
        description: string;
        prefill: {
            email: string;
            contact: string;
            name: string;
        };
        theme: {
            color: string;
        };
    };
    onSuccess: (data: any) => void;
    onFailure: (error: any) => void;
    onClose: () => void;
}

export const RazorpayWebView: React.FC<RazorpayWebViewProps> = ({
    visible,
    options,
    onSuccess,
    onFailure,
    onClose,
}) => {
    // Generate the HTML for Razorpay Standard Checkout
    const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Razorpay Checkout</title>
        <script src="https://checkout.razorpay.com/v1/checkout.js"></script>
        <style>
          body { 
            display: flex; 
            justify-content: center; 
            align-items: center; 
            height: 100vh; 
            margin: 0; 
            background-color: #f8fafc;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
          }
          .loader {
            border: 4px solid #f3f3f3;
            border-top: 4px solid #f97316;
            border-radius: 50%;
            width: 40px;
            height: 40px;
            animation: spin 1s linear infinite;
          }
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
          .text {
            margin-top: 15px;
            color: #64748b;
            font-size: 14px;
          }
          .container {
            display: flex;
            flex-direction: column;
            align-items: center;
          }
        </style>
      </head>
      <body>
        <div class="container" id="loader-container">
          <div class="loader"></div>
          <p class="text">Connecting to Razorpay...</p>
        </div>

        <script>
          const options = ${JSON.stringify(options)};
          
          options.handler = function(response) {
            window.ReactNativeWebView.postMessage(JSON.stringify({
              type: 'SUCCESS',
              data: response
            }));
          };
          
          options.modal = {
            ondismiss: function() {
              window.ReactNativeWebView.postMessage(JSON.stringify({
                type: 'CANCELLED'
              }));
            },
            escape: false,
            backdropclose: false
          };
          
          try {
            const rzp = new Razorpay(options);
            
            rzp.on('payment.failed', function (response){
              window.ReactNativeWebView.postMessage(JSON.stringify({
                type: 'FAILED',
                data: response.error
              }));
            });
            
            window.onload = function() {
              rzp.open();
              // Hide loader after a moment to let Razorpay UI take over
              setTimeout(() => {
                document.getElementById('loader-container').style.display = 'none';
              }, 2000);
            };
          } catch (e) {
            window.ReactNativeWebView.postMessage(JSON.stringify({
              type: 'ERROR',
              message: e.message
            }));
          }
        </script>
      </body>
    </html>
  `;

    const handleMessage = (event: any) => {
        try {
            const data = JSON.parse(event.nativeEvent.data);
            console.log('WebView Message:', data.type);

            if (data.type === 'SUCCESS') {
                onSuccess(data.data);
            } else if (data.type === 'CANCELLED') {
                onClose();
            } else if (data.type === 'FAILED' || data.type === 'ERROR') {
                onFailure(data.data || data.message);
            }
        } catch (e) {
            console.error('Error parsing message from WebView:', e);
        }
    };

    return (
        <Modal visible={visible} animationType="slide" transparent={false}>
            <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                        <Text style={styles.closeText}>✕ Cancel</Text>
                    </TouchableOpacity>
                    <Text style={styles.title}>Secure Payment</Text>
                    <View style={{ width: 60 }} />
                </View>
                <WebView
                    source={{ html }}
                    onMessage={handleMessage}
                    javaScriptEnabled={true}
                    domStorageEnabled={true}
                    startInLoadingState={true}
                    originWhitelist={['*']}
                    style={{ flex: 1 }}
                />
            </SafeAreaView>
        </Modal>
    );
};

const styles = StyleSheet.create({
    header: {
        height: 60,
        backgroundColor: '#fff',
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    closeButton: {
        width: 80,
    },
    closeText: {
        color: '#ef4444',
        fontSize: 14,
        fontWeight: 'bold',
    },
    title: {
        flex: 1,
        textAlign: 'center',
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
    }
});
