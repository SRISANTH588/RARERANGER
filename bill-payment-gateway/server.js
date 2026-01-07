// Backend Server for Real Razorpay Integration
// File: server.js

const express = require('express');
const crypto = require('crypto');
const cors = require('cors');
const Razorpay = require('razorpay');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public')); // Serve your HTML files

// Razorpay Instance with LIVE credentials
const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID, // Your LIVE key
    key_secret: process.env.RAZORPAY_KEY_SECRET // Your LIVE secret
});

// Create Order (for real payments)
app.post('/api/create-order', async (req, res) => {
    try {
        const { amount, currency = 'INR', receipt } = req.body;
        
        const options = {
            amount: amount * 100, // Amount in paise
            currency: currency,
            receipt: receipt || `receipt_${Date.now()}`,
            notes: {
                merchant: 'Rare Ranger Pay',
                created_at: new Date().toISOString()
            }
        };
        
        const order = await razorpay.orders.create(options);
        
        res.json({
            success: true,
            order_id: order.id,
            amount: order.amount,
            currency: order.currency,
            key: process.env.RAZORPAY_KEY_ID
        });
        
    } catch (error) {
        console.error('Order creation failed:', error);
        res.status(500).json({
            success: false,
            message: 'Order creation failed',
            error: error.message
        });
    }
});

// Verify Payment Signature
app.post('/api/verify-payment', (req, res) => {
    try {
        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature,
            customer_details,
            amount
        } = req.body;

        // Verify signature
        const body = razorpay_order_id + '|' + razorpay_payment_id;
        const expectedSignature = crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
            .update(body.toString())
            .digest('hex');

        const isAuthentic = expectedSignature === razorpay_signature;

        if (isAuthentic) {
            // Payment is verified - Money will be settled to your bank account
            
            // Store transaction in your database
            const transaction = {
                payment_id: razorpay_payment_id,
                order_id: razorpay_order_id,
                amount: amount,
                customer: customer_details,
                status: 'completed',
                settlement_status: 'pending', // Razorpay will settle to your bank
                created_at: new Date(),
                // Add your commission calculation
                your_commission: amount * 0.025, // 2.5% commission
                net_settlement: amount * 0.975 // Amount after Razorpay fees
            };
            
            // TODO: Save to your database
            console.log('✅ REAL PAYMENT RECEIVED:', transaction);
            
            // Send success response
            res.json({
                success: true,
                message: 'Payment verified successfully',
                transaction_id: razorpay_payment_id,
                settlement_info: {
                    amount: amount,
                    your_commission: transaction.your_commission,
                    settlement_time: '24-48 hours to your bank account'
                }
            });
            
        } else {
            res.status(400).json({
                success: false,
                message: 'Payment verification failed'
            });
        }
        
    } catch (error) {
        console.error('Payment verification error:', error);
        res.status(500).json({
            success: false,
            message: 'Payment verification failed',
            error: error.message
        });
    }
});

// Webhook for Real-time Payment Updates
app.post('/api/webhook', (req, res) => {
    const webhookSignature = req.headers['x-razorpay-signature'];
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
    
    const body = JSON.stringify(req.body);
    
    const expectedSignature = crypto
        .createHmac('sha256', webhookSecret)
        .update(body)
        .digest('hex');
    
    if (webhookSignature === expectedSignature) {
        const event = req.body.event;
        const payment = req.body.payload.payment.entity;
        
        console.log('🔔 Webhook received:', event);
        
        switch (event) {
            case 'payment.captured':
                // Payment successful - money captured
                console.log('💰 MONEY RECEIVED:', payment.amount / 100, 'INR');
                handlePaymentCaptured(payment);
                break;
                
            case 'payment.failed':
                console.log('❌ Payment failed:', payment.id);
                handlePaymentFailed(payment);
                break;
                
            case 'order.paid':
                console.log('✅ Order completed:', payment.order_id);
                break;
                
            case 'settlement.processed':
                // Money transferred to your bank account
                console.log('🏦 MONEY SETTLED TO YOUR BANK:', req.body.payload.settlement.entity);
                break;
        }
        
        res.status(200).json({ status: 'ok' });
    } else {
        res.status(400).json({ error: 'Invalid signature' });
    }
});

// Get Payment Details
app.get('/api/payment/:paymentId', async (req, res) => {
    try {
        const payment = await razorpay.payments.fetch(req.params.paymentId);
        res.json({
            success: true,
            payment: payment
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Get Settlement Details (Money transferred to your bank)
app.get('/api/settlements', async (req, res) => {
    try {
        const settlements = await razorpay.settlements.all();
        res.json({
            success: true,
            settlements: settlements.items
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Handle successful payment
function handlePaymentCaptured(payment) {
    // Update your database
    // Send confirmation emails/SMS
    // Update inventory if applicable
    console.log('Processing successful payment:', payment.id);
}

// Handle failed payment
function handlePaymentFailed(payment) {
    // Update transaction status
    // Send failure notifications
    console.log('Processing failed payment:', payment.id);
}

// Health check
app.get('/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        message: 'Rare Ranger Pay Server Running',
        timestamp: new Date().toISOString()
    });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`🚀 Rare Ranger Pay Server running on port ${PORT}`);
    console.log(`💳 Ready to accept REAL payments!`);
    console.log(`🏦 Money will be settled to your registered bank account`);
});

module.exports = app;