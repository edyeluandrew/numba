// NUMBA/backend/utils/paymentService.js
const axios = require('axios');

// MTN Mobile Money Payment
const initiateMTNPayment = async (orderData) => {
  try {
    const { amount, phoneNumber, orderId } = orderData;
    
    // MTN MoMo API integration
    const response = await axios.post(`${process.env.MTN_API_BASE_URL}/collection/v1_0/requesttopay`, {
      amount: amount.toString(),
      currency: 'UGX',
      externalId: orderId,
      payer: {
        partyIdType: 'MSISDN',
        partyId: phoneNumber.replace('+256', '256')
      },
      payerMessage: `Payment for order ${orderId} at Numba Hotel`,
      payeeNote: `Order ${orderId} - Numba Hotel Kabale`
    }, {
      headers: {
        'Authorization': `Bearer ${process.env.MTN_API_KEY}`,
        'X-Reference-Id': orderId,
        'X-Target-Environment': process.env.NODE_ENV === 'production' ? 'live' : 'sandbox',
        'Content-Type': 'application/json'
      }
    });

    return {
      success: true,
      transactionId: response.data.referenceId || orderId,
      message: 'Payment initiated successfully'
    };
  } catch (error) {
    console.error('MTN Payment Error:', error);
    return {
      success: false,
      error: error.response?.data?.message || 'Payment initiation failed'
    };
  }
};

// Airtel Money Payment
const initiateAirtelPayment = async (orderData) => {
  try {
    const { amount, phoneNumber, orderId } = orderData;
    
    // Airtel Money API integration
    const response = await axios.post(`${process.env.AIRTEL_API_BASE_URL}/merchant/v1/payments/`, {
      reference: orderId,
      subscriber: {
        country: 'UG',
        currency: 'UGX',
        msisdn: phoneNumber.replace('+256', '256')
      },
      transaction: {
        amount: amount,
        country: 'UG',
        currency: 'UGX',
        id: orderId
      }
    }, {
      headers: {
        'Authorization': `Bearer ${process.env.AIRTEL_API_KEY}`,
        'Content-Type': 'application/json',
        'X-Country': 'UG',
        'X-Currency': 'UGX'
      }
    });

    return {
      success: true,
      transactionId: response.data.data?.transaction?.id || orderId,
      message: 'Payment initiated successfully'
    };
  } catch (error) {
    console.error('Airtel Payment Error:', error);
    return {
      success: false,
      error: error.response?.data?.message || 'Payment initiation failed'
    };
  }
};

// Malika (Stellar) Payment
const initiateMalikaPayment = async (orderData) => {
  try {
    const { amount, orderId, customerInfo } = orderData;
    
    // Malika Stellar Wallet API integration
    const response = await axios.post(`${process.env.MALIKA_API_BASE_URL}/payment/initiate`, {
      amount: amount,
      currency: 'UGX',
      reference: orderId,
      description: `Payment for order ${orderId} at Numba Hotel Kabale`,
      customer: {
        email: customerInfo.email,
        phone: customerInfo.phone
      },
      callback_url: process.env.MALIKA_CALLBACK_URL
    }, {
      headers: {
        'Authorization': `Bearer ${process.env.MALIKA_API_KEY}`,
        'Content-Type': 'application/json'
      }
    });

    return {
      success: true,
      transactionId: response.data.transaction_id,
      paymentUrl: response.data.payment_url,
      message: 'Payment initiated successfully'
    };
  } catch (error) {
    console.error('Malika Payment Error:', error);
    return {
      success: false,
      error: error.response?.data?.message || 'Payment initiation failed'
    };
  }
};

// Generic payment initiator
const initiatePayment = async (paymentMethod, orderData) => {
  switch (paymentMethod.toLowerCase()) {
    case 'mtn':
      return await initiateMTNPayment(orderData);
    case 'airtel':
      return await initiateAirtelPayment(orderData);
    case 'malika':
      return await initiateMalikaPayment(orderData);
    case 'dfcu':
      // TODO: Implement DFCU bank payment
      return { success: false, error: 'DFCU payment not implemented yet' };
    case 'visa':
      // TODO: Implement Visa card payment
      return { success: false, error: 'Visa payment not implemented yet' };
    case 'equity':
      // TODO: Implement Equity bank payment
      return { success: false, error: 'Equity payment not implemented yet' };
    case 'stanbic':
      // TODO: Implement Stanbic bank payment
      return { success: false, error: 'Stanbic payment not implemented yet' };
    case 'cash':
      return { success: true, transactionId: `CASH_${Date.now()}`, message: 'Cash payment recorded' };
    default:
      return { success: false, error: 'Invalid payment method' };
  }
};

module.exports = {
  initiatePayment,
  initiateMTNPayment,
  initiateAirtelPayment,
  initiateMalikaPayment
};