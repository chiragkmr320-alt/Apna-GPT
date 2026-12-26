
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { verifyEmail, resendOTP } from "../services/auth.service";

const VerifyEmailPage = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const email = location.state?.email || "";

    const [timer, setTimer] = useState(30);
    const [canResend, setCanResend] = useState(false);
    const [serverError, setServerError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");
    const [isVerified, setIsVerified] = useState(false);
    const [isResending, setIsResending] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting }
    } = useForm();

    useEffect(() => {
        if (timer <= 0) {
            setCanResend(true);
            return;
        }

        const interval = setInterval(() => {
            setTimer((prev) => prev - 1);
        }, 1000);

        return () => clearInterval(interval);
    }, [timer]);

    const onSubmit = async (data) => {
        setServerError("");
        setSuccessMessage("");

        try {
            await verifyEmail({ email, otp: data.otp });

            setIsVerified(true);
            setSuccessMessage("Email verified successfully! Redirecting to login...");

            setTimeout(() => {
                navigate("/login", { replace: true });
            }, 1000);

        } catch (error) {
            setServerError(
                error.response?.data?.message ||
                "OTP verification failed. Please try again."
            );
        }
    };

    const handleResendOTP = async () => {
        if (isResending || isVerified) return;

        setServerError("");
        setSuccessMessage("");
        setIsResending(true);

        try {
            await resendOTP(email);

            setSuccessMessage("A new OTP has been sent to your email.");
            setTimer(30);
            setCanResend(false);

        } catch (error) {
            setServerError(
                error.response?.data?.message ||
                "Unable to resend OTP. Please try again."
            );
        } finally {
            setIsResending(false);
        }
    };

    if (!email) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 px-6">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-gray-900">
                        Email not found
                    </h2>

                    <p className="text-gray-500 mt-2">
                        Please register again to verify your email.
                    </p>

                    <Link
                        to="/register"
                        className="inline-block mt-6 text-violet-700 font-semibold"
                    >
                        Go to Register
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-white flex">

            {/* Left Section */}
            <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-violet-950 via-purple-900 to-indigo-900 text-white flex-col justify-between p-12">

                <div>
                    <h1 className="text-3xl font-bold tracking-tight">
                        Apna<span className="text-violet-300">GPT</span>
                    </h1>

                    <p className="text-violet-200 mt-2 text-sm">
                        Your personal AI workspace
                    </p>
                </div>

                <div className="max-w-lg">
                    <div className="w-16 h-16 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center text-3xl mb-8">
                        ✉
                    </div>

                    <h2 className="text-5xl font-bold leading-tight">
                        One step
                        <br />
                        closer to
                        <br />
                        <span className="text-violet-300">
                            smarter work.
                        </span>
                    </h2>

                    <p className="text-violet-200 mt-6 text-lg leading-relaxed">
                        Verify your email to secure your account
                        and start exploring your personal AI workspace.
                    </p>
                </div>

                <p className="text-sm text-violet-300">
                    © 2026 Apna GPT. All rights reserved.
                </p>
            </div>

            {/* Right Section */}
            <div className="w-full lg:w-1/2 flex items-center justify-center px-6 py-12">

                <div className="w-full max-w-md">

                    <div className="w-16 h-16 rounded-2xl bg-violet-100 flex items-center justify-center text-3xl mb-8">
                        ✉️
                    </div>

                    <h2 className="text-3xl font-bold text-gray-900">
                        Verify your email
                    </h2>

                    <p className="text-gray-500 mt-3 leading-relaxed">
                        We've sent a 6-digit verification code to
                        <span className="block font-semibold text-gray-800 mt-1">
                            {email}
                        </span>
                    </p>

                    <form
                        onSubmit={handleSubmit(onSubmit)}
                        className="mt-8 space-y-6"
                    >

                        {/* OTP */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-3">
                                Enter verification code
                            </label>

                            <input
                                type="text"
                                inputMode="numeric"
                                autoComplete="one-time-code"
                                maxLength={6}
                                disabled={isVerified}
                                placeholder="Enter 6-digit OTP"
                                {...register("otp", {
                                    required: "OTP is required",
                                    pattern: {
                                        value: /^[0-9]{6}$/,
                                        message: "OTP must contain exactly 6 digits"
                                    }
                                })}
                                className="w-full px-4 py-4 text-center text-2xl tracking-[0.5em] font-semibold border border-gray-200 rounded-xl outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-100 transition"
                            />

                            {errors.otp && (
                                <p className="text-sm text-red-600 mt-2">
                                    {errors.otp.message}
                                </p>
                            )}
                        </div>

                        {/* Server Error */}
                        {serverError && (
                            <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg p-3">
                                {serverError}
                            </p>
                        )}

                        {/* Success */}
                        {successMessage && (
                            <p className="text-sm text-green-700 bg-green-50 border border-green-100 rounded-lg p-3">
                                {successMessage}
                            </p>
                        )}

                        {/* Verify Button */}
                        <button
                            type="submit"
                            disabled={isSubmitting || isVerified}
                            className="w-full bg-violet-700 hover:bg-violet-800 disabled:opacity-60 text-white font-semibold py-3.5 rounded-xl transition shadow-lg shadow-violet-200"
                        >
                            {isVerified
                                ? "Email Verified"
                                : isSubmitting
                                    ? "Verifying..."
                                    : "Verify Email"}
                        </button>

                    </form>

                    {/* Resend OTP */}
                    <div className="text-center mt-7 text-sm">

                        <p className="text-gray-500">
                            Didn't receive the code?
                        </p>

                        {canResend ? (
                            <button
                                type="button"
                                disabled={isResending || isVerified}
                                onClick={handleResendOTP}
                                className="mt-2 text-violet-700 font-semibold hover:text-violet-900 disabled:opacity-50"
                            >
                                {isResending ? "Sending..." : "Resend OTP"}
                            </button>
                        ) : (
                            <p className="mt-2 text-gray-500">
                                Resend code in{" "}
                                <span className="font-semibold text-violet-700">
                                    00:{String(timer).padStart(2, "0")}
                                </span>
                            </p>
                        )}

                    </div>

                    <p className="text-center text-gray-500 mt-8 text-sm">
                        <Link
                            to="/login"
                            className="text-violet-700 font-semibold hover:text-violet-900"
                        >
                            ← Back to Login
                        </Link>
                    </p>

                </div>
            </div>
        </div>
    );
};

export default VerifyEmailPage;
