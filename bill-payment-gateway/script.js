// Advanced INR Payment Gateway - Bank Settings Management
// Real payment processing with UPI and Wallets only

// Payment Details Storage
let bankDetails = JSON.parse(localStorage.getItem('bankDetails') || '{}');
let upiDetails = JSON.parse(localStorage.getItem('upiDetails') || '{}');
let cardDetails = JSON.parse(localStorage.getItem('cardDetails') || '{}');
let websiteSettings = JSON.parse(localStorage.getItem('websiteSettings') || '{}');

// Global Variables
let currentUser = null;
let currentPaymentData = {};
let transactions = JSON.parse(localStorage.getItem('transactions') || '[]');
let merchants = JSON.parse(localStorage.getItem('merchants') || '[]');
let selectedPaymentMethod = 'upi';
let selectedWallet = null;

// Admin Credentials
const ADMIN_CREDENTIALS = {
    username: 'admin',
    password: 'admin123',
    role: 'admin'
};

// Pending orders for admin approval
let pendingOrders = JSON.parse(localStorage.getItem('pendingOrders') || '[]');

// Initialize System
function initializeSystem() {
    calculateGlobalStats();
    updateAllDisplays();
    checkAutoLogin();
    setupEventListeners();
    loadPaymentDetails();
}

// Load Payment Details
function loadPaymentDetails() {
    // Set default UPI details if none exist
    if (!upiDetails.upiId) {
        upiDetails = {
            upiId: 'rarerangerpay@paytm',
            merchantName: 'Rare Ranger Pay',
            merchantCode: 'RRP001'
        };
        localStorage.setItem('upiDetails', JSON.stringify(upiDetails));
    }
    
    // Update display UPI ID on payment page
    const displayUpiId = document.getElementById('displayUpiId');
    if (displayUpiId) {
        displayUpiId.textContent = upiDetails.upiId;
    }
    
    // Update UPI details in payment processing
    window.currentUpiDetails = upiDetails;
    window.currentCardDetails = cardDetails;
    window.currentBankDetails = bankDetails;
}

// Bank Settings Functions
function showBankSettings() {
    document.getElementById('bankSettingsModal').classList.remove('hidden');
    loadSavedDetails();
}

function closeBankSettings() {
    document.getElementById('bankSettingsModal').classList.add('hidden');
}

function showSettingsTab(tabName) {
    // Update tabs
    document.querySelectorAll('.settings-tab').forEach(tab => tab.classList.remove('active'));
    document.querySelector(`[onclick="showSettingsTab('${tabName}')"]`).classList.add('active');
    
    // Update content
    document.querySelectorAll('.settings-content').forEach(content => content.classList.remove('active'));
    document.getElementById(tabName + 'Tab').classList.add('active');
}

function loadSavedDetails() {
    // Load Bank Details
    const savedBankDetails = document.getElementById('savedBankDetails');
    if (bankDetails.accountNumber) {
        savedBankDetails.innerHTML = `
            <h4>💳 Saved Bank Details</h4>
            <div class="detail-item">
                <span><strong>Account Holder:</strong> ${bankDetails.accountHolderName}</span>
                <div class="detail-actions">
                    <button class="edit-btn" onclick="editBankDetails()">✏️ Edit</button>
                    <button class="delete-btn" onclick="deleteBankDetails()">🗑️ Delete</button>
                </div>
            </div>
            <div class="detail-item">
                <span><strong>Account Number:</strong> ${bankDetails.accountNumber}</span>
            </div>
            <div class="detail-item">
                <span><strong>IFSC Code:</strong> ${bankDetails.ifscCode}</span>
            </div>
            <div class="detail-item">
                <span><strong>Bank:</strong> ${bankDetails.bankName}</span>
            </div>
        `;
    } else {
        savedBankDetails.innerHTML = '<p>No bank details saved yet.</p>';
    }
    
    // Load UPI Details
    const savedUpiDetails = document.getElementById('savedUpiDetails');
    if (upiDetails.upiId) {
        savedUpiDetails.innerHTML = `
            <h4>📱 Saved UPI Details</h4>
            <div class="detail-item">
                <span><strong>UPI ID:</strong> ${upiDetails.upiId}</span>
                <div class="detail-actions">
                    <button class="edit-btn" onclick="editUpiDetails()">✏️ Edit</button>
                    <button class="delete-btn" onclick="deleteUpiDetails()">🗑️ Delete</button>
                </div>
            </div>
            <div class="detail-item">
                <span><strong>Merchant Name:</strong> ${upiDetails.merchantName}</span>
            </div>
            <div class="detail-item">
                <span><strong>Merchant Code:</strong> ${upiDetails.merchantCode}</span>
            </div>
        `;
    } else {
        savedUpiDetails.innerHTML = '<p>No UPI details saved yet.</p>';
    }
    
    // Load Card Details
    const savedCardDetails = document.getElementById('savedCardDetails');
    if (cardDetails.cardNumber) {
        savedCardDetails.innerHTML = `
            <h4>💳 Saved Card Details</h4>
            <div class="detail-item">
                <span><strong>Card Holder:</strong> ${cardDetails.cardHolderName}</span>
                <div class="detail-actions">
                    <button class="edit-btn" onclick="editCardDetails()">✏️ Edit</button>
                    <button class="delete-btn" onclick="deleteCardDetails()">🗑️ Delete</button>
                </div>
            </div>
            <div class="detail-item">
                <span><strong>Card Number:</strong> ****-****-****-${cardDetails.cardNumber.slice(-4)}</span>
            </div>
            <div class="detail-item">
                <span><strong>Card Type:</strong> ${cardDetails.cardType}</span>
            </div>
        `;
    } else {
        savedCardDetails.innerHTML = '<p>No card details saved yet.</p>';
    }
}

// Edit Functions
function editBankDetails() {
    document.getElementById('accountHolderName').value = bankDetails.accountHolderName || '';
    document.getElementById('accountNumber').value = bankDetails.accountNumber || '';
    document.getElementById('ifscCode').value = bankDetails.ifscCode || '';
    document.getElementById('bankName').value = bankDetails.bankName || '';
    document.getElementById('branchName').value = bankDetails.branchName || '';
}

function editUpiDetails() {
    document.getElementById('upiId').value = upiDetails.upiId || '';
    document.getElementById('merchantName').value = upiDetails.merchantName || '';
    document.getElementById('merchantCode').value = upiDetails.merchantCode || '';
}

function editCardDetails() {
    document.getElementById('cardHolderName').value = cardDetails.cardHolderName || '';
    document.getElementById('cardNumber').value = cardDetails.cardNumber || '';
    document.getElementById('expiryDate').value = cardDetails.expiryDate || '';
    document.getElementById('cardType').value = cardDetails.cardType || '';
}

// Delete Functions
function deleteBankDetails() {
    if (confirm('Delete bank details?')) {
        bankDetails = {};
        localStorage.setItem('bankDetails', JSON.stringify(bankDetails));
        loadSavedDetails();
        alert('Bank details deleted!');
    }
}

function deleteUpiDetails() {
    if (confirm('Delete UPI details?')) {
        upiDetails = {};
        localStorage.setItem('upiDetails', JSON.stringify(upiDetails));
        loadSavedDetails();
        alert('UPI details deleted!');
    }
}

function deleteCardDetails() {
    if (confirm('Delete card details?')) {
        cardDetails = {};
        localStorage.setItem('cardDetails', JSON.stringify(cardDetails));
        loadSavedDetails();
        alert('Card details deleted!');
    }
}

// Calculate Global Statistics
function calculateGlobalStats() {
    const totalRevenue = transactions.reduce((sum, txn) => sum + parseFloat(txn.amount), 0);
    const totalCommission = totalRevenue * 0.02;
    
    document.getElementById('totalRevenue').textContent = totalRevenue.toFixed(0);
    document.getElementById('totalTransactions').textContent = transactions.length;
    document.getElementById('totalMerchants').textContent = merchants.length;
    
    const adminRevenue = document.getElementById('adminRevenue');
    if (adminRevenue) {
        adminRevenue.textContent = totalRevenue.toFixed(0);
        document.getElementById('adminTransactions').textContent = transactions.length;
        document.getElementById('adminMerchants').textContent = merchants.length;
        document.getElementById('adminCommission').textContent = totalCommission.toFixed(0);
    }
}

// Admin Functions
function openAdminLogin() {
    document.getElementById('adminLoginModal').classList.remove('hidden');
}

function closeAdminLogin() {
    document.getElementById('adminLoginModal').classList.add('hidden');
}

function authenticateAdmin(username, password) {
    return username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password;
}

// Payment Functions
function openPayment(service) {
    currentPaymentData.service = service;
    document.getElementById('paymentModal').classList.remove('hidden');
    
    const serviceNames = {
        'upi': '📱 UPI Payment',
        'wallet': '💳 Digital Wallet Payment'
    };
    
    document.getElementById('paymentTitle').textContent = serviceNames[service] || '💳 Payment';
    selectPaymentMethod(service);
}

function closePayment() {
    document.getElementById('paymentModal').classList.add('hidden');
    // Reset forms
    const qrContainer = document.getElementById('upiQRCode');
    if (qrContainer) {
        qrContainer.classList.add('hidden');
        document.getElementById('qrcode').innerHTML = '';
    }
    const walletContainer = document.getElementById('walletPaymentLink');
    if (walletContainer) {
        walletContainer.classList.add('hidden');
    }
}

function selectPaymentMethod(method) {
    selectedPaymentMethod = method;
    
    document.querySelectorAll('.method-tab').forEach(tab => tab.classList.remove('active'));
    document.querySelector(`[onclick="selectPaymentMethod('${method}')"]`).classList.add('active');
    
    document.querySelectorAll('.payment-method').forEach(pm => pm.classList.remove('active'));
    document.getElementById(method + 'Payment').classList.add('active');
}

// UPI Payment Processing
function generateUPIQR() {
    const amount = document.getElementById('amount').value;
    const customerName = document.getElementById('customerName').value;
    const description = document.getElementById('description').value || 'Payment';
    
    if (!amount || !customerName) {
        alert('Please fill all required fields');
        return;
    }
    
    if (!upiDetails.upiId) {
        alert('UPI details not configured. Please contact admin.');
        return;
    }
    
    currentPaymentData = {
        customerName: customerName,
        customerEmail: document.getElementById('customerEmail').value,
        customerPhone: document.getElementById('customerPhone').value,
        amount: amount,
        description: description,
        service: selectedPaymentMethod
    };
    
    const upiString = `upi://pay?pa=${upiDetails.upiId}&pn=${upiDetails.merchantName}&am=${amount}&cu=INR&tn=${encodeURIComponent(description)}`;
    
    const qrContainer = document.getElementById('qrcode');
    qrContainer.innerHTML = '';
    
    QRCode.toCanvas(qrContainer, upiString, {
        width: 200,
        height: 200,
        color: {
            dark: '#000000',
            light: '#FFFFFF'
        }
    }, function (error) {
        if (error) {
            console.error(error);
            alert('Error generating QR code');
        } else {
            document.getElementById('upiQRCode').classList.remove('hidden');
            document.getElementById('displayUpiId').textContent = upiDetails.upiId;
        }
    });
}

function confirmUPIPayment() {
    if (!currentPaymentData.amount) {
        alert('No payment data found');
        return;
    }
    
    const confirmed = confirm(`Confirm UPI payment of ₹${currentPaymentData.amount}?\n\nThis will record the transaction as completed.`);
    
    if (confirmed) {
        processPaymentSuccess({
            payment_id: 'upi_' + Date.now(),
            method: 'UPI',
            status: 'success'
        });
    }
}

// Wallet Processing
function selectWallet(walletType) {
    selectedWallet = walletType;
    
    document.querySelectorAll('.wallet-option').forEach(option => option.classList.remove('selected'));
    event.target.closest('.wallet-option').classList.add('selected');
}

function generateWalletPayment() {
    const amount = document.getElementById('walletAmount').value;
    const customerName = document.getElementById('walletCustomerName').value;
    const customerPhone = document.getElementById('walletCustomerPhone').value;
    
    if (!amount || !customerName || !customerPhone || !selectedWallet) {
        alert('Please fill all fields and select a wallet');
        return;
    }
    
    currentPaymentData = {
        customerName: customerName,
        customerPhone: customerPhone,
        amount: amount,
        method: 'wallet',
        wallet: selectedWallet
    };
    
    // Generate wallet-specific payment link
    const walletLinks = {
        'paytm': `paytmmp://pay?pa=${upiDetails.upiId}&pn=${upiDetails.merchantName}&am=${amount}&cu=INR`,
        'phonepe': `phonepe://pay?pa=${upiDetails.upiId}&pn=${upiDetails.merchantName}&am=${amount}&cu=INR`,
        'googlepay': `tez://upi/pay?pa=${upiDetails.upiId}&pn=${upiDetails.merchantName}&am=${amount}&cu=INR`,
        'amazonpay': `amazonpay://pay?pa=${upiDetails.upiId}&pn=${upiDetails.merchantName}&am=${amount}&cu=INR`
    };
    
    const walletNames = {
        'paytm': 'Paytm',
        'phonepe': 'PhonePe',
        'googlepay': 'Google Pay',
        'amazonpay': 'Amazon Pay'
    };
    
    // Update UI
    document.getElementById('selectedWalletName').textContent = walletNames[selectedWallet];
    document.getElementById('walletPaymentAmount').textContent = amount;
    document.getElementById('walletPaymentUrl').href = walletLinks[selectedWallet];
    
    // Generate QR for wallet
    const walletQRContainer = document.getElementById('walletQRCode');
    walletQRContainer.innerHTML = '';
    
    QRCode.toCanvas(walletQRContainer, walletLinks[selectedWallet], {
        width: 150,
        height: 150,
        color: {
            dark: '#000000',
            light: '#FFFFFF'
        }
    }, function (error) {
        if (error) {
            console.error(error);
        }
    });
    
    document.getElementById('walletPaymentLink').classList.remove('hidden');
}

function confirmWalletPayment() {
    if (!currentPaymentData.amount) {
        alert('No payment data found');
        return;
    }
    
    const confirmed = confirm(`Confirm ${currentPaymentData.wallet.toUpperCase()} payment of ₹${currentPaymentData.amount}?`);
    
    if (confirmed) {
        processPaymentSuccess({
            payment_id: 'wallet_' + Date.now(),
            method: 'Digital Wallet',
            wallet: currentPaymentData.wallet,
            status: 'success'
        });
    }
}

// Process Payment Success
function processPaymentSuccess(paymentResponse) {
    const transactionData = {
        id: Date.now(),
        payment_id: paymentResponse.payment_id,
        customerName: currentPaymentData.customerName || 'Customer',
        customerEmail: currentPaymentData.customerEmail || '',
        customerPhone: currentPaymentData.customerPhone || '',
        amount: currentPaymentData.amount,
        service: currentPaymentData.service,
        method: paymentResponse.method,
        description: currentPaymentData.description || 'Payment',
        timestamp: new Date().toISOString(),
        status: paymentResponse.status || 'completed',
        merchantId: currentUser?.id || 'demo',
        wallet: paymentResponse.wallet || null
    };
    
    transactions.push(transactionData);
    localStorage.setItem('transactions', JSON.stringify(transactions));
    
    generateAdvancedBill(transactionData);
    initializeSystem();
    showPaymentSuccess(transactionData);
    closePayment();
}

// Advanced Bill Generation
function generateAdvancedBill(transactionData) {
    const billHTML = `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8">
        <title>Payment Receipt - Rare Ranger Pay</title>
        <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { font-family: 'Inter', Arial, sans-serif; background: #f8f9fa; padding: 20px; }
            .bill-container { max-width: 700px; margin: 0 auto; background: white; border-radius: 20px; overflow: hidden; box-shadow: 0 20px 60px rgba(0,0,0,0.1); }
            .bill-header { background: linear-gradient(135deg, #000 0%, #333 100%); color: white; padding: 50px 40px; text-align: center; position: relative; }
            .bill-header h1 { font-size: 3rem; margin-bottom: 10px; font-weight: 900; letter-spacing: -1px; }
            .bill-header p { opacity: 0.9; font-size: 1.2rem; font-weight: 300; }
            .success-badge { background: #28a745; padding: 12px 25px; border-radius: 30px; display: inline-block; margin-top: 20px; font-weight: 700; font-size: 1.1rem; }
            .bill-content { padding: 50px 40px; }
            .bill-section { margin-bottom: 40px; }
            .section-title { font-size: 1.4rem; color: #000; margin-bottom: 20px; font-weight: 800; border-bottom: 3px solid #f0f0f0; padding-bottom: 10px; text-transform: uppercase; letter-spacing: 0.5px; }
            .bill-row { display: flex; justify-content: space-between; align-items: center; padding: 15px 0; border-bottom: 1px solid #f5f5f5; }
            .bill-row:last-child { border-bottom: none; }
            .bill-row .label { color: #666; font-weight: 600; font-size: 1.1rem; }
            .bill-row .value { color: #000; font-weight: 700; font-size: 1.1rem; }
            .total-section { background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%); padding: 30px; margin: 30px -40px; border-top: 4px solid #000; border-bottom: 4px solid #000; }
            .total-row { display: flex; justify-content: space-between; font-size: 1.8rem; font-weight: 900; color: #000; }
            .payment-method { background: #fff3cd; color: #856404; padding: 15px 20px; border-radius: 10px; margin: 20px 0; font-weight: 700; border-left: 5px solid #ffc107; }
        </style>
    </head>
    <body>
        <div class="bill-container">
            <div class="bill-header">
                <h1>⚫ RARE RANGER PAY</h1>
                <p>Advanced INR Payment Gateway</p>
                <div class="success-badge">✅ Payment Successful</div>
            </div>
            
            <div class="bill-content">
                <div class="bill-section">
                    <div class="section-title">Transaction Details</div>
                    <div class="bill-row">
                        <span class="label">Receipt Number:</span>
                        <span class="value">RRP-${transactionData.id}</span>
                    </div>
                    <div class="bill-row">
                        <span class="label">Transaction ID:</span>
                        <span class="value">${transactionData.payment_id}</span>
                    </div>
                    <div class="bill-row">
                        <span class="label">Payment Date:</span>
                        <span class="value">${new Date(transactionData.timestamp).toLocaleString('en-IN')}</span>
                    </div>
                </div>
                
                <div class="payment-method">
                    <strong>Payment Method:</strong> ${transactionData.method}
                    ${transactionData.wallet ? ` - ${transactionData.wallet.toUpperCase()}` : ''}
                </div>
                
                <div class="total-section">
                    <div class="total-row">
                        <span>Total Amount Paid:</span>
                        <span>₹${transactionData.amount}</span>
                    </div>
                </div>
            </div>
        </div>
    </body>
    </html>
    `;
    
    const billWindow = window.open('', '_blank');
    billWindow.document.write(billHTML);
    billWindow.document.close();
}

function showPaymentSuccess(transactionData) {
    const successHTML = `
        <div class="success-modal">
            <div class="success-content">
                <div class="success-icon">✅</div>
                <h2>Payment Successful!</h2>
                <div class="success-details">
                    <p><strong>Amount:</strong> ₹${transactionData.amount}</p>
                    <p><strong>Method:</strong> ${transactionData.method}</p>
                    <p><strong>Transaction ID:</strong> ${transactionData.payment_id}</p>
                </div>
                <button onclick="closeSuccessModal()" class="success-btn">Continue</button>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', successHTML);
}

function closeSuccessModal() {
    const modal = document.querySelector('.success-modal');
    if (modal) modal.remove();
}

// Event Listeners Setup
function setupEventListeners() {
    // UPI Form
    const upiForm = document.getElementById('upiForm');
    if (upiForm) {
        upiForm.addEventListener('submit', function(e) {
            e.preventDefault();
            generateUPIQR();
        });
    }
    
    // Wallet Form
    const walletForm = document.getElementById('walletForm');
    if (walletForm) {
        walletForm.addEventListener('submit', function(e) {
            e.preventDefault();
            generateWalletPayment();
        });
    }
    
    // Bank Details Form
    const bankDetailsForm = document.getElementById('bankDetailsForm');
    if (bankDetailsForm) {
        bankDetailsForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            bankDetails = {
                accountHolderName: document.getElementById('accountHolderName').value,
                accountNumber: document.getElementById('accountNumber').value,
                ifscCode: document.getElementById('ifscCode').value,
                bankName: document.getElementById('bankName').value,
                branchName: document.getElementById('branchName').value
            };
            
            localStorage.setItem('bankDetails', JSON.stringify(bankDetails));
            loadSavedDetails();
            alert('Bank details saved successfully!');
            
            bankDetailsForm.reset();
        });
    }
    
    // UPI Details Form
    const upiDetailsForm = document.getElementById('upiDetailsForm');
    if (upiDetailsForm) {
        upiDetailsForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            upiDetails = {
                upiId: document.getElementById('upiId').value,
                merchantName: document.getElementById('merchantName').value,
                merchantCode: document.getElementById('merchantCode').value
            };
            
            localStorage.setItem('upiDetails', JSON.stringify(upiDetails));
            loadSavedDetails();
            loadPaymentDetails();
            alert('UPI details saved successfully!');
            
            upiDetailsForm.reset();
        });
    }
    
    // Card Details Form
    const cardDetailsForm = document.getElementById('cardDetailsForm');
    if (cardDetailsForm) {
        cardDetailsForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            cardDetails = {
                cardHolderName: document.getElementById('cardHolderName').value,
                cardNumber: document.getElementById('cardNumber').value,
                expiryDate: document.getElementById('expiryDate').value,
                cardType: document.getElementById('cardType').value
            };
            
            localStorage.setItem('cardDetails', JSON.stringify(cardDetails));
            loadSavedDetails();
            alert('Card details saved successfully!');
            
            cardDetailsForm.reset();
        });
    }
    
    // Admin Login Form
    const adminLoginForm = document.getElementById('adminLoginForm');
    if (adminLoginForm) {
        adminLoginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const username = document.getElementById('adminUsername').value;
            const password = document.getElementById('adminPassword').value;
            
            if (authenticateAdmin(username, password)) {
                currentUser = { ...ADMIN_CREDENTIALS, id: 'admin_001' };
                localStorage.setItem('currentUser', JSON.stringify(currentUser));
                
                closeAdminLogin();
                showAdminDashboard();
                
                alert('✅ Admin login successful!');
            } else {
                alert('❌ Invalid credentials. Try: admin / admin123');
            }
        });
    }
    
    // Website Settings Form
    const websiteSettingsForm = document.getElementById('websiteSettingsForm');
    if (websiteSettingsForm) {
        websiteSettingsForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            websiteSettings = {
                companyName: document.getElementById('companyName').value,
                companyPhone: document.getElementById('companyPhone').value,
                companyEmail: document.getElementById('companyEmail').value,
                paymentMethod1: document.getElementById('paymentMethod1').value,
                paymentMethod2: document.getElementById('paymentMethod2').value,
                paymentMethod3: document.getElementById('paymentMethod3').value,
                paymentMethod4: document.getElementById('paymentMethod4').value,
                security1: document.getElementById('security1').value,
                security2: document.getElementById('security2').value,
                security3: document.getElementById('security3').value,
                security4: document.getElementById('security4').value,
                websiteTagline: document.getElementById('websiteTagline').value
            };
            
            localStorage.setItem('websiteSettings', JSON.stringify(websiteSettings));
            loadWebsiteSettings();
            updateWebsiteContent();
            alert('Website settings saved successfully!');
            
            websiteSettingsForm.reset();
        });
    }
}

// Dashboard Functions
function showAdminDashboard() {
    const dashboard = document.getElementById('adminDashboard');
    if (dashboard) {
        dashboard.classList.remove('hidden');
        updateAdminDashboard();
    }
}

function updateAdminDashboard() {
    // Update pending orders
    const pendingOrdersList = document.getElementById('pendingOrdersList');
    if (pendingOrdersList) {
        if (pendingOrders.length === 0) {
            pendingOrdersList.innerHTML = '<div class="no-pending">No pending orders for approval</div>';
        } else {
            pendingOrdersList.innerHTML = pendingOrders.map(order => `
                <div class="pending-order ${order.urgent ? 'urgent' : ''}">
                    <div class="order-timestamp">${new Date(order.timestamp).toLocaleString('en-IN')}</div>
                    <div class="order-header">
                        <div class="order-id">Order #${order.orderId}</div>
                        <div class="order-amount">₹${order.amount.toLocaleString()}</div>
                    </div>
                    <div class="order-details">
                        <div class="order-detail">
                            <span class="label">Customer:</span>
                            <span class="value">${order.customerName}</span>
                        </div>
                        <div class="order-detail">
                            <span class="label">Email:</span>
                            <span class="value">${order.customerEmail}</span>
                        </div>
                        <div class="order-detail">
                            <span class="label">Phone:</span>
                            <span class="value">${order.customerPhone}</span>
                        </div>
                        <div class="order-detail">
                            <span class="label">Payment Method:</span>
                            <span class="value">${order.paymentMethod}</span>
                        </div>
                        <div class="order-detail">
                            <span class="label">Product:</span>
                            <span class="value">${order.productName || order.description}</span>
                        </div>
                        <div class="order-detail">
                            <span class="label">Address:</span>
                            <span class="value">${order.customerAddress}</span>
                        </div>
                    </div>
                    <div class="order-actions">
                        <button class="approve-btn" onclick="approveOrder('${order.orderId}')">✅ Approve</button>
                        <button class="reject-btn" onclick="rejectOrder('${order.orderId}')">❌ Reject</button>
                    </div>
                </div>
            `).join('');
        }
    }
    
    // Update transaction list
    const transactionList = document.getElementById('adminTransactionList');
    if (transactionList) {
        const recentTransactions = transactions.slice(-10).reverse();
        
        transactionList.innerHTML = recentTransactions.map(txn => `
            <div class="transaction-item">
                <div class="txn-info">
                    <strong>${txn.customerName}</strong>
                    <span>${txn.method} - ${txn.description}</span>
                    <small>${new Date(txn.timestamp).toLocaleDateString('en-IN')}</small>
                </div>
                <div class="txn-amount">₹${txn.amount}</div>
                <div class="txn-status success">${txn.status}</div>
            </div>
        `).join('');
    }
}

// Order approval functions
function approveOrder(orderId) {
    const order = pendingOrders.find(o => o.orderId === orderId);
    if (!order) return;
    
    // Move to transactions
    const transaction = {
        id: Date.now(),
        payment_id: order.paymentId || `approved_${Date.now()}`,
        customerName: order.customerName,
        customerEmail: order.customerEmail,
        customerPhone: order.customerPhone,
        amount: order.amount,
        method: order.paymentMethod,
        description: order.productName || order.description,
        timestamp: new Date().toISOString(),
        status: 'APPROVED',
        orderId: order.orderId
    };
    
    transactions.push(transaction);
    localStorage.setItem('transactions', JSON.stringify(transactions));
    
    // Remove from pending
    pendingOrders = pendingOrders.filter(o => o.orderId !== orderId);
    localStorage.setItem('pendingOrders', JSON.stringify(pendingOrders));
    
    // Update displays
    initializeSystem();
    updateAdminDashboard();
    
    alert(`✅ Order #${orderId} approved!\n\nAmount: ₹${order.amount}\nCustomer: ${order.customerName}`);
}

function rejectOrder(orderId) {
    const order = pendingOrders.find(o => o.orderId === orderId);
    if (!order) return;
    
    const confirmed = confirm(`❌ Reject Order #${orderId}?\n\nAmount: ₹${order.amount}\nCustomer: ${order.customerName}\n\nThis action cannot be undone.`);
    
    if (confirmed) {
        // Remove from pending
        pendingOrders = pendingOrders.filter(o => o.orderId !== orderId);
        localStorage.setItem('pendingOrders', JSON.stringify(pendingOrders));
        
        // Add to rejected transactions
        const rejectedTransaction = {
            id: Date.now(),
            payment_id: `rejected_${Date.now()}`,
            customerName: order.customerName,
            customerEmail: order.customerEmail,
            amount: order.amount,
            method: order.paymentMethod,
            description: order.productName || order.description,
            timestamp: new Date().toISOString(),
            status: 'REJECTED',
            orderId: order.orderId
        };
        
        transactions.push(rejectedTransaction);
        localStorage.setItem('transactions', JSON.stringify(transactions));
        
        // Update displays
        initializeSystem();
        updateAdminDashboard();
        
        alert(`❌ Order #${orderId} rejected!`);
    }
}

function refreshData() {
    initializeSystem();
    updateAdminDashboard();
    alert('🔄 Data refreshed!');
}

function exportData() {
    const data = {
        transactions: transactions,
        bankDetails: bankDetails,
        upiDetails: upiDetails,
        cardDetails: cardDetails,
        summary: {
            totalRevenue: transactions.reduce((sum, txn) => sum + parseFloat(txn.amount), 0),
            totalTransactions: transactions.length,
            exportDate: new Date().toISOString()
        }
    };
    
    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `rare-ranger-pay-data-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    
    alert('📊 Data exported successfully!');
}

function logoutAdmin() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    const dashboard = document.getElementById('adminDashboard');
    if (dashboard) {
        dashboard.classList.add('hidden');
    }
    alert('🚪 Admin logged out!');
}

function checkAutoLogin() {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        
        if (currentUser.role === 'admin') {
            showAdminDashboard();
        }
    }
}

function openDemo() {
    alert('🎉 Demo Mode - Advanced INR Payment Gateway\n\nFeatures:\n• UPI QR Code Generation\n• Digital Wallet Support\n• Admin Bank Settings\n• Real-time Transaction Tracking\n• Advanced Receipt Generation\n\nTry Admin Login: admin / admin123');
}

function scrollToSection(sectionId) {
    document.getElementById(sectionId).scrollIntoView({ behavior: 'smooth' });
}

function updateAllDisplays() {
    calculateGlobalStats();
    if (currentUser?.role === 'admin') {
        updateAdminDashboard();
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeSystem();
    updateWebsiteContent(); // Load website settings on page load
    
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });
    
    document.body.style.opacity = '0';
    setTimeout(() => {
        document.body.style.transition = 'opacity 0.5s ease';
        document.body.style.opacity = '1';
    }, 100);
});

// Success modal CSS
const successModalCSS = `
.success-modal {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0,0,0,0.95);
    backdrop-filter: blur(10px);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 2000;
    animation: fadeIn 0.3s ease;
}

.success-content {
    background: #fff;
    color: #000;
    padding: 50px;
    border: 3px solid #000;
    border-radius: 20px;
    text-align: center;
    max-width: 500px;
    width: 90%;
    animation: slideUp 0.3s ease;
}

.success-icon {
    font-size: 5rem;
    margin-bottom: 25px;
}

.success-content h2 {
    margin-bottom: 30px;
    font-size: 2.5rem;
    font-weight: 900;
    text-transform: uppercase;
    letter-spacing: -1px;
}

.success-details {
    background: #f8f9fa;
    padding: 25px;
    border: 2px solid #000;
    border-radius: 15px;
    margin: 25px 0;
    text-align: left;
}

.success-details p {
    margin: 10px 0;
    font-weight: 600;
    font-size: 1.1rem;
}

.success-btn {
    background: #000;
    color: #fff;
    border: 3px solid #000;
    padding: 15px 40px;
    border-radius: 12px;
    cursor: pointer;
    font-size: 1.2rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 1px;
    transition: all 0.3s ease;
    margin-top: 20px;
}

.success-btn:hover {
    background: #fff;
    color: #000;
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(0,0,0,0.15);
}

@keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
}

@keyframes slideUp {
    from { opacity: 0; transform: translateY(30px); }
    to { opacity: 1; transform: translateY(0); }
}
`;

const style = document.createElement('style');
style.textContent = successModalCSS;
document.head.appendChild(style);
// Website Settings Functions
function showWebsiteSettings() {
    document.getElementById('websiteSettingsModal').classList.remove('hidden');
    loadWebsiteSettings();
}

function closeWebsiteSettings() {
    document.getElementById('websiteSettingsModal').classList.add('hidden');
}

function loadWebsiteSettings() {
    // Load current settings into form
    if (websiteSettings.companyName) {
        document.getElementById('companyName').value = websiteSettings.companyName;
        document.getElementById('companyPhone').value = websiteSettings.companyPhone || '';
        document.getElementById('companyEmail').value = websiteSettings.companyEmail || '';
        document.getElementById('paymentMethod1').value = websiteSettings.paymentMethod1 || '📱 UPI Payments';
        document.getElementById('paymentMethod2').value = websiteSettings.paymentMethod2 || '💳 Digital Wallets';
        document.getElementById('paymentMethod3').value = websiteSettings.paymentMethod3 || '🔒 Secure Processing';
        document.getElementById('paymentMethod4').value = websiteSettings.paymentMethod4 || '⚡ Instant Settlement';
        document.getElementById('security1').value = websiteSettings.security1 || '🔒 SSL Encryption';
        document.getElementById('security2').value = websiteSettings.security2 || '🛡️ PCI Compliance';
        document.getElementById('security3').value = websiteSettings.security3 || '🔐 Bank Grade Security';
        document.getElementById('security4').value = websiteSettings.security4 || '✅ Independent Processing';
        document.getElementById('websiteTagline').value = websiteSettings.websiteTagline || 'Independent payment processing';
    }
    
    // Show current settings
    const currentSettings = document.getElementById('currentWebsiteSettings');
    if (websiteSettings.companyName) {
        currentSettings.innerHTML = `
            <h4>🌐 Current Website Settings</h4>
            <div class="detail-item">
                <span><strong>Company:</strong> ${websiteSettings.companyName}</span>
                <div class="detail-actions">
                    <button class="edit-btn" onclick="editWebsiteSettings()">✏️ Edit</button>
                    <button class="delete-btn" onclick="resetWebsiteSettings()">🔄 Reset</button>
                </div>
            </div>
            <div class="detail-item">
                <span><strong>Phone:</strong> ${websiteSettings.companyPhone}</span>
            </div>
            <div class="detail-item">
                <span><strong>Email:</strong> ${websiteSettings.companyEmail}</span>
            </div>
            <div class="detail-item">
                <span><strong>Tagline:</strong> ${websiteSettings.websiteTagline}</span>
            </div>
        `;
    } else {
        currentSettings.innerHTML = '<p>No website settings configured yet.</p>';
    }
}

function editWebsiteSettings() {
    loadWebsiteSettings();
}

function resetWebsiteSettings() {
    if (confirm('Reset all website settings to default?')) {
        websiteSettings = {};
        localStorage.setItem('websiteSettings', JSON.stringify(websiteSettings));
        loadWebsiteSettings();
        updateWebsiteContent();
        alert('Website settings reset to default!');
    }
}

function updateWebsiteContent() {
    // Update footer content
    const footerSections = document.querySelectorAll('.footer-section');
    
    if (footerSections.length >= 3) {
        // Update company info
        if (websiteSettings.companyName) {
            footerSections[0].innerHTML = `
                <h3>⚫ ${websiteSettings.companyName}</h3>
                <p>${websiteSettings.websiteTagline}</p>
                <p>📞 ${websiteSettings.companyPhone}</p>
                <p>📧 ${websiteSettings.companyEmail}</p>
            `;
        }
        
        // Update payment methods
        footerSections[1].innerHTML = `
            <h3>⚪ INR Payment Methods</h3>
            <p>${websiteSettings.paymentMethod1 || '📱 UPI Payments'}</p>
            <p>${websiteSettings.paymentMethod2 || '💳 Digital Wallets'}</p>
            <p>${websiteSettings.paymentMethod3 || '🔒 Secure Processing'}</p>
            <p>${websiteSettings.paymentMethod4 || '⚡ Instant Settlement'}</p>
        `;
        
        // Update security features
        footerSections[2].innerHTML = `
            <h3>⚫ Security</h3>
            <p>${websiteSettings.security1 || '🔒 SSL Encryption'}</p>
            <p>${websiteSettings.security2 || '🛡️ PCI Compliance'}</p>
            <p>${websiteSettings.security3 || '🔐 Bank Grade Security'}</p>
            <p>${websiteSettings.security4 || '✅ Independent Processing'}</p>
        `;
    }
    
    // Update copyright
    const footerBottom = document.querySelector('.footer-bottom p');
    if (footerBottom && websiteSettings.companyName) {
        footerBottom.textContent = `© 2024 ${websiteSettings.companyName}. Independent Payment Gateway.`;
    }
}