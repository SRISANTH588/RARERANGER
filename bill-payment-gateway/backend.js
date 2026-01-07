// Backend API Simulation (Node.js/Express style)
// This would be your actual backend server code

const express = require('express');
const crypto = require('crypto');
const nodemailer = require('nodemailer');
const twilio = require('twilio');

const app = express();
app.use(express.json());

// Razorpay Configuration
const RAZORPAY_KEY_SECRET = 'your_razorpay_key_secret';
const WEBHOOK_SECRET = 'whsec_payease_secret_key';

// Email Configuration
const emailTransporter = nodemailer.createTransporter({
    service: 'gmail',
    auth: {
        user: 'your-email@gmail.com',
        pass: 'your-app-password'
    }
});

// SMS Configuration
const twilioClient = twilio('your_twilio_sid', 'your_twilio_token');

// Verify Payment Signature
function verifyPaymentSignature(orderId, paymentId, signature) {
    const body = orderId + '|' + paymentId;
    const expectedSignature = crypto
        .createHmac('sha256', RAZORPAY_KEY_SECRET)
        .update(body.toString())
        .digest('hex');
    
    return expectedSignature === signature;
}

// API Endpoints

// Verify Payment
app.post('/api/verify-payment', (req, res) => {
    try {
        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature,
            bill_number,
            service_type,
            amount
        } = req.body;

        // Verify signature
        const isValid = verifyPaymentSignature(
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature
        );

        if (isValid) {
            // Store transaction in database
            const transaction = {
                payment_id: razorpay_payment_id,
                order_id: razorpay_order_id,
                bill_number,
                service_type,
                amount: parseFloat(amount),
                status: 'completed',
                commission: parseFloat(amount) * 0.02, // 2% commission
                net_amount: parseFloat(amount) * 0.98,
                timestamp: new Date()
            };

            // Save to database (MongoDB/MySQL)
            // await Transaction.create(transaction);

            res.json({
                success: true,
                verified: true,
                transaction_id: razorpay_payment_id,
                message: 'Payment verified successfully'
            });
        } else {
            res.status(400).json({
                success: false,
                message: 'Invalid payment signature'
            });
        }
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Payment verification failed'
        });
    }
});

// Send Bill via Email
app.post('/api/send-bill', async (req, res) => {
    try {
        const { to, subject, html } = req.body;

        const mailOptions = {
            from: 'PayEase Gateway <noreply@payease.com>',
            to: to,
            subject: subject,
            html: html,
            attachments: [
                {
                    filename: 'receipt.pdf',
                    content: generatePDFBuffer(req.body.billData),
                    contentType: 'application/pdf'
                }
            ]
        };

        await emailTransporter.sendMail(mailOptions);

        res.json({
            success: true,
            message: 'Bill sent successfully via email'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to send email'
        });
    }
});

// Send SMS Notification
app.post('/api/send-sms', async (req, res) => {
    try {
        const { to, message } = req.body;

        await twilioClient.messages.create({
            body: message,
            from: '+1234567890', // Your Twilio number
            to: to
        });

        res.json({
            success: true,
            message: 'SMS sent successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to send SMS'
        });
    }
});

// Webhook for Razorpay Events
app.post('/api/webhook', (req, res) => {
    const signature = req.headers['x-razorpay-signature'];
    const body = JSON.stringify(req.body);

    const expectedSignature = crypto
        .createHmac('sha256', WEBHOOK_SECRET)
        .update(body)
        .digest('hex');

    if (signature === expectedSignature) {
        const event = req.body.event;
        const payment = req.body.payload.payment.entity;

        switch (event) {
            case 'payment.captured':
                // Handle successful payment
                handlePaymentCaptured(payment);
                break;
            case 'payment.failed':
                // Handle failed payment
                handlePaymentFailed(payment);
                break;
        }

        res.status(200).json({ status: 'ok' });
    } else {
        res.status(400).json({ error: 'Invalid signature' });
    }
});

// Get Transaction History
app.get('/api/transactions', (req, res) => {
    // Fetch from database
    // const transactions = await Transaction.find().sort({ timestamp: -1 });
    
    res.json({
        success: true,
        transactions: [], // Your transaction data
        total_revenue: 0,
        total_commission: 0
    });
});

// Generate PDF Buffer (using libraries like puppeteer or jsPDF)
function generatePDFBuffer(billData) {
    // Implementation for PDF generation
    // return pdfBuffer;
}

function handlePaymentCaptured(payment) {
    // Update transaction status
    // Send confirmation emails/SMS
    // Update accounting records
}

function handlePaymentFailed(payment) {
    // Update transaction status
    // Send failure notifications
    // Handle refunds if needed
}

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`PayEase Backend running on port ${PORT}`);
});

module.exports = app;