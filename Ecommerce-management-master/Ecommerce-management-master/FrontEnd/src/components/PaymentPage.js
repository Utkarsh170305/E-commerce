import React, { useState, useEffect } from 'react'; // Removed useContext
import { useNavigate, useLocation } from 'react-router-dom'; // Added useLocation
// Removed ProductContext import as totalPrice is no longer used from context here

const PaymentPage = () => {
    const [currentTime, setCurrentTime] = useState(new Date());
    const navigate = useNavigate();
    const location = useLocation(); // Get location object

    // Get the order total passed via navigation state, default to 0 if not found
    const orderTotal = location.state?.orderTotal ?? 0; 

    useEffect(() => {
        // Update time every second
        const timerId = setInterval(() => {
            setCurrentTime(new Date());
        }, 1000);

        // Cleanup interval on component unmount
        return () => clearInterval(timerId);
    }, []);

    const handlePaymentSuccess = () => {
        // In a real app, you'd integrate with a payment gateway here.
        // For now, we'll simulate success.
        alert('Payment Successful! Redirecting to home.');
        // Cart should already be cleared by handleOrder in context
        navigate('/'); // Navigate to home page
    };

    const formatTime = (date) => {
        const hours = date.getHours().toString().padStart(2, '0');
        const minutes = date.getMinutes().toString().padStart(2, '0');
        const seconds = date.getSeconds().toString().padStart(2, '0');
        return `${hours}:${minutes}:${seconds}`;
    };

    return (
        <div style={{ padding: '20px', textAlign: 'center', border: '1px solid #ccc', margin: '20px auto', maxWidth: '500px', borderRadius: '8px' }}>
            <h1>Payment Options</h1>
            <p>Current Time: <strong>{formatTime(currentTime)}</strong></p>
            <hr style={{ margin: '20px 0' }} />
            <h2>Order Summary</h2>
            {/* Display the orderTotal from navigation state */}
            <p>Total Amount Due: <strong>${orderTotal ? orderTotal.toFixed(2) : '0.00'}</strong></p>
            {/* Add more order summary details if needed */}
            <hr style={{ margin: '20px 0' }} />
            <h3>Select Payment Method:</h3>
            {/* Basic payment options example */}
            <div style={{ margin: '10px 0' }}>
                <button onClick={handlePaymentSuccess} style={{ padding: '10px 20px', marginRight: '10px', cursor: 'pointer' }}>
                    Pay with Credit Card (Simulated)
                </button>
                <button onClick={handlePaymentSuccess} style={{ padding: '10px 20px', cursor: 'pointer' }}>
                    Pay with PayPal (Simulated)
                </button>
            </div>
            <button onClick={() => navigate(-1)} style={{ marginTop: '20px', padding: '8px 15px', cursor: 'pointer' }}>
                Go Back
            </button>
        </div>
    );
};

export default PaymentPage;
