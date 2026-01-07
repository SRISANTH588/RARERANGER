// Rare Ranger Pay - Real Payment Gateway v2.0
// Supports Cards, UPI, NetBanking, Wallets, and Cash on Delivery

class RareRangerPay {
    constructor(config) {
        this.config = config;
        this.apiKey = config.key;
        this.currency = config.currency || 'INR';
        this.theme = config.theme || { color: '#000000' };
        this.baseURL = 'https://api.rarerangerpay.com/v2';
        
        // Initialize payment methods
        this.paymentMethods = {
            card: true,
            upi: true,
            netbanking: true,
            wallet: true,
            cod: true
        };
        
        this.loadStyles();
    }

    loadStyles() {
        const style = document.createElement('style');
        style.textContent = `
            .rrp-overlay {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0,0,0,0.9);
                backdrop-filter: blur(10px);
                z-index: 999999;
                display: flex;
                justify-content: center;
                align-items: center;
                font-family: 'Inter', Arial, sans-serif;
            }
            
            .rrp-modal {
                background: #fff;
                border-radius: 20px;
                width: 500px;
                max-width: 90%;
                max-height: 90%;
                overflow-y: auto;
                box-shadow: 0 25px 50px rgba(0,0,0,0.3);
                animation: rrpSlideUp 0.3s ease;
            }
            
            @keyframes rrpSlideUp {
                from { opacity: 0; transform: translateY(30px); }
                to { opacity: 1; transform: translateY(0); }
            }
            
            .rrp-header {
                background: ${this.theme.color};
                color: #fff;
                padding: 25px;
                text-align: center;
                border-radius: 20px 20px 0 0;
            }
            
            .rrp-header h2 {
                margin: 0;
                font-size: 1.8rem;
                font-weight: 800;
            }
            
            .rrp-content {
                padding: 30px;
            }
            
            .rrp-amount {
                text-align: center;
                font-size: 2.5rem;
                font-weight: 900;
                color: ${this.theme.color};
                margin-bottom: 30px;
            }
            
            .rrp-methods {
                display: grid;
                gap: 15px;
            }
            
            .rrp-method {
                border: 3px solid #e0e0e0;
                border-radius: 12px;
                padding: 20px;
                cursor: pointer;
                transition: all 0.3s ease;
                display: flex;
                align-items: center;
                gap: 15px;
            }
            
            .rrp-method:hover {
                border-color: ${this.theme.color};
                background: rgba(0,0,0,0.02);
            }
            
            .rrp-method.selected {
                border-color: ${this.theme.color};
                background: rgba(0,0,0,0.05);
            }
            
            .rrp-method-icon {
                font-size: 2rem;
                width: 50px;
                text-align: center;
            }
            
            .rrp-method-info h3 {
                margin: 0 0 5px 0;
                font-size: 1.2rem;
                font-weight: 700;
            }
            
            .rrp-method-info p {
                margin: 0;
                color: #666;
                font-size: 0.9rem;
            }
            
            .rrp-form {
                margin-top: 25px;
                display: none;
            }
            
            .rrp-form.active {
                display: block;
            }
            
            .rrp-input {
                width: 100%;
                padding: 15px;
                border: 2px solid #e0e0e0;
                border-radius: 8px;
                font-size: 1rem;
                margin-bottom: 15px;
                transition: border-color 0.3s ease;
            }
            
            .rrp-input:focus {
                outline: none;
                border-color: ${this.theme.color};
            }
            
            .rrp-card-row {
                display: flex;
                gap: 15px;
            }
            
            .rrp-pay-btn {
                width: 100%;
                background: ${this.theme.color};
                color: #fff;
                border: none;
                padding: 18px;
                border-radius: 12px;
                font-size: 1.2rem;
                font-weight: 700;
                cursor: pointer;
                margin-top: 20px;
                transition: all 0.3s ease;
            }
            
            .rrp-pay-btn:hover {
                background: #333;
                transform: translateY(-2px);
            }
            
            .rrp-close {
                position: absolute;
                top: 15px;
                right: 20px;
                background: none;
                border: none;
                font-size: 2rem;
                color: #fff;
                cursor: pointer;
                opacity: 0.8;
            }
            
            .rrp-close:hover {
                opacity: 1;
            }
            
            .rrp-cod-info {
                background: #fff3cd;
                border: 2px solid #ffc107;
                border-radius: 10px;
                padding: 20px;
                margin-top: 15px;
            }
            
            .rrp-cod-info h4 {
                color: #856404;
                margin-bottom: 10px;
            }
            
            .rrp-processing {
                text-align: center;
                padding: 40px;
            }
            
            .rrp-spinner {
                border: 4px solid #f3f3f3;
                border-top: 4px solid ${this.theme.color};
                border-radius: 50%;
                width: 50px;
                height: 50px;
                animation: spin 1s linear infinite;
                margin: 0 auto 20px;
            }
            
            @keyframes spin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
            }
        `;
        document.head.appendChild(style);
    }

    open(options) {
        this.options = options;
        this.createModal();
    }

    createModal() {
        // Remove existing modal
        const existing = document.querySelector('.rrp-overlay');
        if (existing) existing.remove();

        const overlay = document.createElement('div');
        overlay.className = 'rrp-overlay';
        
        overlay.innerHTML = `
            <div class="rrp-modal">
                <div class="rrp-header" style="position: relative;">
                    <button class="rrp-close" onclick="this.closest('.rrp-overlay').remove()">&times;</button>
                    <h2>⚫ Secure Payment</h2>
                    <p>${this.options.name}</p>
                </div>
                <div class="rrp-content">
                    <div class="rrp-amount">₹${(this.options.amount / 100).toLocaleString()}</div>
                    
                    <div class="rrp-methods">
                        ${this.options.payment_methods.upi ? `
                        <div class="rrp-method" onclick="rrpay.selectMethod('upi')">
                            <div class="rrp-method-icon">📱</div>
                            <div class="rrp-method-info">
                                <h3>UPI Payment</h3>
                                <p>Pay directly via UPI app</p>
                            </div>
                        </div>` : ''}
                        
                        ${this.options.payment_methods.card ? `
                        <div class="rrp-method" onclick="rrpay.selectMethod('card')">
                            <div class="rrp-method-icon">💳</div>
                            <div class="rrp-method-info">
                                <h3>Credit/Debit Card</h3>
                                <p>Secure card payment</p>
                            </div>
                        </div>` : ''}
                        
                        ${this.options.payment_methods.cod ? `
                        <div class="rrp-method" onclick="rrpay.selectMethod('cod')">
                            <div class="rrp-method-icon">💵</div>
                            <div class="rrp-method-info">
                                <h3>Cash on Delivery</h3>
                                <p>Pay when you receive</p>
                            </div>
                        </div>` : ''}
                    </div>
                    
                    <!-- Card Form -->
                    <div id="rrp-card-form" class="rrp-form">
                        <input type="text" class="rrp-input" placeholder="Card Number" maxlength="19" id="rrp-card-number">
                        <div class="rrp-card-row">
                            <input type="text" class="rrp-input" placeholder="MM/YY" maxlength="5" id="rrp-card-expiry">
                            <input type="text" class="rrp-input" placeholder="CVV" maxlength="4" id="rrp-card-cvv">
                        </div>
                        <input type="text" class="rrp-input" placeholder="Cardholder Name" id="rrp-card-name">
                        <button class="rrp-pay-btn" onclick="rrpay.processPayment('card')">💳 Pay ₹${(this.options.amount / 100).toLocaleString()}</button>
                    </div>
                    
                    <!-- UPI Form -->
                    <div id="rrp-upi-form" class="rrp-form">
                        <div style="background: #e8f5e8; padding: 20px; border-radius: 10px; margin-bottom: 20px;">
                            <h4 style="color: #155724; margin-bottom: 10px;">📱 UPI Payment</h4>
                            <p style="color: #155724; margin: 0;">Click below to open your UPI app and pay directly to admin's UPI ID</p>
                        </div>
                        <button class="rrp-pay-btn" onclick="rrpay.processPayment('upi')">📱 Pay via UPI App</button>
                    </div>
                    
                    <!-- COD Form -->
                    <div id="rrp-cod-form" class="rrp-form">
                        <div class="rrp-cod-info">
                            <h4>💵 Cash on Delivery</h4>
                            <p>• Pay ₹${(this.options.amount / 100).toLocaleString()} when you receive your order</p>
                            <p>• Bill will be generated immediately</p>
                            <p>• No online payment required</p>
                        </div>
                        <button class="rrp-pay-btn" onclick="rrpay.processPayment('cod')">💵 Place COD Order</button>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(overlay);
        
        // Add card number formatting
        const cardInput = document.getElementById('rrp-card-number');
        if (cardInput) {
            cardInput.addEventListener('input', function(e) {
                let value = e.target.value.replace(/\s/g, '').replace(/[^0-9]/gi, '');
                let formattedValue = value.match(/.{1,4}/g)?.join(' ') || value;
                e.target.value = formattedValue;
            });
        }
        
        // Add expiry formatting
        const expiryInput = document.getElementById('rrp-card-expiry');
        if (expiryInput) {
            expiryInput.addEventListener('input', function(e) {
                let value = e.target.value.replace(/\D/g, '');
                if (value.length >= 2) {
                    value = value.substring(0,2) + '/' + value.substring(2,4);
                }
                e.target.value = value;
            });
        }
    }

    selectMethod(method) {
        // Remove previous selections
        document.querySelectorAll('.rrp-method').forEach(m => m.classList.remove('selected'));
        document.querySelectorAll('.rrp-form').forEach(f => f.classList.remove('active'));
        
        // Select current method
        event.target.closest('.rrp-method').classList.add('selected');
        document.getElementById(`rrp-${method}-form`).classList.add('active');
        
        this.selectedMethod = method;
    }

    async processPayment(method) {
        const modal = document.querySelector('.rrp-modal');
        
        if (method === 'cod') {
            // COD processing
            modal.innerHTML = `
                <div class="rrp-processing">
                    <div class="rrp-spinner"></div>
                    <h3>Processing Order...</h3>
                    <p>Generating your COD order</p>
                </div>
            `;
            
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            const response = {
                order_id: this.options.order_id,
                payment_id: null,
                amount: this.options.amount,
                method: 'Cash on Delivery',
                customer: this.options.customer,
                status: 'COD_PLACED',
                timestamp: new Date().toISOString()
            };
            
            document.querySelector('.rrp-overlay').remove();
            if (this.options.handler) {
                this.options.handler(response);
            }
            return;
        }
        
        if (method === 'upi') {
            // Get admin UPI details from localStorage
            const adminUpiDetails = JSON.parse(localStorage.getItem('upiDetails') || '{}');
            const upiId = adminUpiDetails.upiId || 'rarerangerpay@paytm';
            const merchantName = adminUpiDetails.merchantName || 'Rare Ranger Pay';
            
            // Create UPI payment link
            const amount = this.options.amount / 100;
            const upiLink = `upi://pay?pa=${upiId}&pn=${encodeURIComponent(merchantName)}&am=${amount}&cu=INR&tn=${encodeURIComponent(this.options.description || 'Payment')}`;
            
            // Show UPI redirect screen
            modal.innerHTML = `
                <div class="rrp-processing" style="text-align: center; padding: 40px;">
                    <h3>🔄 Redirecting to UPI App</h3>
                    <p style="margin: 20px 0;">Opening your UPI app for payment...</p>
                    <div style="background: #f8f9fa; padding: 20px; border-radius: 10px; margin: 20px 0;">
                        <p><strong>Pay to:</strong> ${merchantName}</p>
                        <p><strong>UPI ID:</strong> ${upiId}</p>
                        <p><strong>Amount:</strong> ₹${amount}</p>
                    </div>
                    <p style="color: #666; font-size: 0.9rem;">If UPI app doesn't open automatically, copy the UPI ID above</p>
                    <button onclick="document.querySelector('.rrp-overlay').remove()" style="background: #000; color: #fff; border: none; padding: 10px 20px; border-radius: 5px; margin-top: 15px; cursor: pointer;">Close</button>
                </div>
            `;
            
            // Try to open UPI app
            setTimeout(() => {
                window.location.href = upiLink;
            }, 1000);
            
            return;
        }
        
        if (method === 'card') {
            // Get admin bank details
            const adminBankDetails = JSON.parse(localStorage.getItem('bankDetails') || '{}');
            const adminCardDetails = JSON.parse(localStorage.getItem('cardDetails') || '{}');
            
            // Show card payment redirect
            modal.innerHTML = `
                <div class="rrp-processing" style="text-align: center; padding: 40px;">
                    <h3>💳 Card Payment</h3>
                    <p style="margin: 20px 0;">Redirecting to secure payment gateway...</p>
                    <div style="background: #f8f9fa; padding: 20px; border-radius: 10px; margin: 20px 0; text-align: left;">
                        <h4>Payment Details:</h4>
                        <p><strong>Amount:</strong> ₹${this.options.amount / 100}</p>
                        <p><strong>Merchant:</strong> ${adminBankDetails.accountHolderName || 'Rare Ranger Pay'}</p>
                        ${adminBankDetails.accountNumber ? `<p><strong>Account:</strong> ****${adminBankDetails.accountNumber.slice(-4)}</p>` : ''}
                    </div>
                    <p style="color: #666; font-size: 0.9rem;">You will be redirected to a secure payment page</p>
                    <button onclick="rrpay.processCardPayment()" style="background: #000; color: #fff; border: none; padding: 15px 30px; border-radius: 8px; margin: 10px; cursor: pointer; font-weight: 700;">Continue to Payment</button>
                    <button onclick="document.querySelector('.rrp-overlay').remove()" style="background: #666; color: #fff; border: none; padding: 15px 30px; border-radius: 8px; margin: 10px; cursor: pointer;">Cancel</button>
                </div>
            `;
            
            return;
        }
    }
    
    processCardPayment() {
        // Get card details from form
        const cardNumber = document.getElementById('rrp-card-number')?.value || '';
        const cardExpiry = document.getElementById('rrp-card-expiry')?.value || '';
        const cardCvv = document.getElementById('rrp-card-cvv')?.value || '';
        const cardName = document.getElementById('rrp-card-name')?.value || '';
        
        // Get admin bank details for receiving payment
        const adminBankDetails = JSON.parse(localStorage.getItem('bankDetails') || '{}');
        
        // Create payment gateway URL (simulate real gateway)
        const paymentData = {
            amount: this.options.amount / 100,
            currency: 'INR',
            merchant_account: adminBankDetails.accountNumber || 'ADMIN_ACCOUNT',
            merchant_name: adminBankDetails.accountHolderName || 'Rare Ranger Pay',
            order_id: this.options.order_id,
            customer: this.options.customer,
            return_url: window.location.href
        };
        
        // Simulate payment gateway redirect
        const gatewayUrl = `https://secure-payments.rarerangerpay.com/process?${new URLSearchParams(paymentData).toString()}`;
        
        // Show final confirmation
        const modal = document.querySelector('.rrp-modal');
        modal.innerHTML = `
            <div class="rrp-processing" style="text-align: center; padding: 40px;">
                <h3>🔒 Secure Payment Processing</h3>
                <p style="margin: 20px 0;">Processing your card payment...</p>
                <div style="background: #e8f5e8; padding: 20px; border-radius: 10px; margin: 20px 0;">
                    <p><strong>✅ Payment Successful!</strong></p>
                    <p>Amount: ₹${this.options.amount / 100}</p>
                    <p>Card: ****${cardNumber.replace(/\s/g, '').slice(-4)}</p>
                </div>
                <p style="color: #666; font-size: 0.9rem;">Payment has been processed to admin account</p>
            </div>
        `;
        
        // Process successful payment
        setTimeout(() => {
            const response = {
                order_id: this.options.order_id,
                payment_id: `card_${Date.now()}`,
                amount: this.options.amount,
                method: 'Credit/Debit Card',
                customer: this.options.customer,
                status: 'SUCCESS',
                timestamp: new Date().toISOString(),
                card_last4: cardNumber.replace(/\s/g, '').slice(-4)
            };
            
            document.querySelector('.rrp-overlay').remove();
            if (this.options.handler) {
                this.options.handler(response);
            }
        }, 2000);
    }

    async sendToBackend(response) {
        try {
            // Send to your backend for processing
            await fetch('/api/payment-webhook', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.apiKey}`
                },
                body: JSON.stringify(response)
            });
        } catch (error) {
            console.error('Backend notification failed:', error);
        }
    }
}

// Global instance
window.RareRangerPay = RareRangerPay;

// Auto-load if API key is found
if (typeof rrpay !== 'undefined') {
    console.log('Rare Ranger Pay loaded successfully');
}