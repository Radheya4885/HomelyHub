import React, { Suspense, lazy, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { Toaster } from "react-hot-toast";
import Header from "./components/home/Header";
import Footer from "./components/home/Footer";
import PropertyList from "./components/home/PropertyList";
import LoadingSpinner from "./components/LoadingSpinner";
import { currentUser } from "./store/User/user-action";

// Route-level code splitting keeps the marketplace bundle lean and fast
const PropertyDetails = lazy(() =>
  import("./components/propertyDetails/PropertyDetails")
);
const Login = lazy(() => import("./components/user/Login"));
const Signup = lazy(() => import("./components/user/Signup"));
const ForgotPassword = lazy(() => import("./components/user/ForgotPassword"));
const ResetPassword = lazy(() => import("./components/user/ResetPassword"));
const Wishlist = lazy(() => import("./components/user/Wishlist"));
const Profile = lazy(() => import("./components/user/Profile"));
const MyBookings = lazy(() => import("./components/myBookings/MyBookings"));
const BookingDetails = lazy(() =>
  import("./components/myBookings/BookingDetails")
);
const Payment = lazy(() => import("./components/payment/Payment"));
const Accomodation = lazy(() =>
  import("./components/accomodation/Accomodation")
);
const AccomodationForm = lazy(() =>
  import("./components/accomodation/AccomodationForm")
);
const HostDashboard = lazy(() => import("./components/host/HostDashboard"));

function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(currentUser());
  }, [dispatch]);

  return (
    <BrowserRouter>
      <div className="hh-shell">
        <Header />
        <div className="hh-shell-body">
          <Suspense fallback={<LoadingSpinner label="Loading page..." />}>
            <Routes>
              <Route path="/" element={<PropertyList />} />
              <Route path="/stays" element={<Navigate to="/" replace />} />
              <Route path="/propertylist/:id" element={<PropertyDetails />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password/:token" element={<ResetPassword />} />
              <Route path="/wishlist" element={<Wishlist />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/user/mybookings" element={<MyBookings />} />
              <Route
                path="/user/mybookings/:bookingId"
                element={<BookingDetails />}
              />
              <Route path="/payment/:propertyId" element={<Payment />} />
              <Route path="/host/dashboard" element={<HostDashboard />} />
              <Route path="/accomodation" element={<Accomodation />} />
              <Route path="/accomodationform" element={<AccomodationForm />} />
              <Route
                path="/accomodationform/:id"
                element={<AccomodationForm />}
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </div>
        <Footer />
        <Toaster position="top-center" toastOptions={{ duration: 3000 }} />
      </div>
    </BrowserRouter>
  );
}

export default App;
