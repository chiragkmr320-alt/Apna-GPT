
import { useForm } from "react-hook-form";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import { useAuth } from "../../../context/AuthContext";

const LoginPage = () => {
    const { login, loginWithGoogle } = useAuth();
    const navigate = useNavigate();

    const [showPassword, setShowPassword] = useState(false);
    const [serverError, setServerError] = useState("");
    const [isGoogleLoading, setIsGoogleLoading] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting }
    } = useForm();

    // Email and password login
    const onSubmit = async (data) => {
        setServerError("");

        try {
            await login(data);
            navigate("/main", { replace: true });

        } catch (error) {
            setServerError(
                error.response?.data?.message ||
                error.message ||
                "Login failed. Please try again."
            );
        }
    };

    // Google login success
    const handleGoogleSuccess = async (credentialResponse) => {
        if (!credentialResponse.credential) {
            setServerError("Unable to get Google credentials. Please try again.");
            return;
        }

        setServerError("");
        setIsGoogleLoading(true);

        try {
            await loginWithGoogle(credentialResponse.credential);

            navigate("/main", { replace: true });

        } catch (error) {
            setServerError(
                error.response?.data?.message ||
                error.message ||
                "Google login failed. Please try again."
            );
        } finally {
            setIsGoogleLoading(false);
        }
    };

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
                        ✦
                    </div>

                    <h2 className="text-5xl font-bold leading-tight">
                        Think smarter.
                        <br />
                        Create faster.
                        <br />
                        <span className="text-violet-300">
                            With AI.
                        </span>
                    </h2>

                    <p className="text-violet-200 mt-6 text-lg leading-relaxed">
                        Your ideas deserve more. Experience a smarter
                        way to learn, create and get things done.
                    </p>
                </div>

                <p className="text-sm text-violet-300">
                    © 2026 Apna GPT. All rights reserved.
                </p>

            </div>

            {/* Right Section */}
            <div className="w-full lg:w-1/2 flex items-center justify-center px-6 py-12">

                <div className="w-full max-w-md">

                    <div className="mb-10">
                        <h2 className="text-3xl font-bold text-gray-900">
                            Welcome back
                        </h2>

                        <p className="text-gray-500 mt-2">
                            Enter your credentials to access your account.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">

                        {/* Email */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Email address
                            </label>

                            <input
                                type="email"
                                placeholder="you@example.com"
                                {...register("email", {
                                    required: "Email is required",
                                    pattern: {
                                        value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                                        message: "Enter a valid email address"
                                    }
                                })}
                                className="w-full px-4 py-3.5 border border-gray-200 rounded-xl outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-100 transition"
                            />

                            {errors.email && (
                                <p className="text-sm text-red-600 mt-1">
                                    {errors.email.message}
                                </p>
                            )}
                        </div>

                        {/* Password */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Password
                            </label>

                            <div className="relative">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Enter your password"
                                    {...register("password", {
                                        required: "Password is required"
                                    })}
                                    className="w-full px-4 py-3.5 pr-16 border border-gray-200 rounded-xl outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-100 transition"
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-violet-600 hover:text-violet-800"
                                >
                                    {showPassword ? "Hide" : "Show"}
                                </button>
                            </div>

                            {errors.password && (
                                <p className="text-sm text-red-600 mt-1">
                                    {errors.password.message}
                                </p>
                            )}
                        </div>

                        {/* Server Error */}
                        {serverError && (
                            <p
                                role="alert"
                                className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg p-3"
                            >
                                {serverError}
                            </p>
                        )}

                        {/* Login Button */}
                        <button
                            type="submit"
                            disabled={isSubmitting || isGoogleLoading}
                            className="w-full bg-violet-700 hover:bg-violet-800 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold py-3.5 rounded-xl transition duration-200 shadow-lg shadow-violet-200"
                        >
                            {isSubmitting ? "Signing in..." : "Sign in"}
                        </button>

                        {/* Divider */}
                        <div className="relative my-6">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-gray-200"></div>
                            </div>

                            <div className="relative flex justify-center text-sm">
                                <span className="bg-white px-4 text-gray-500">
                                    OR CONTINUE WITH
                                </span>
                            </div>
                        </div>

                        {/* Google Login */}
                        <div className="flex justify-center w-full">
                            {isGoogleLoading ? (
                                <div className="w-full text-center py-3.5 text-violet-700 font-medium">
                                    Signing in with Google...
                                </div>
                            ) : (
                                <div className="w-full flex justify-center">
                                    <GoogleLogin
                                        onSuccess={handleGoogleSuccess}
                                        onError={() => {
                                            setServerError(
                                                "Google login failed. Please try again."
                                            );
                                        }}
                                        useOneTap={false}
                                        theme="outline"
                                        size="large"
                                        text="continue_with"
                                        shape="rectangular"
                                        width="400"
                                    />
                                </div>
                            )}
                        </div>

                    </form>

                    <p className="text-center text-gray-500 mt-8 text-sm">
                        Don't have an account?{" "}
                        <Link
                            to="/register"
                            className="text-violet-700 font-semibold hover:text-violet-900"
                        >
                            Create account
                        </Link>
                    </p>

                </div>

            </div>

        </div>
    );
};

export default LoginPage;
