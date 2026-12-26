
import { useForm } from "react-hook-form";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";

import { registerUser } from "../services/auth.service";
import { useAuth } from "../../../context/AuthContext";

const RegisterPage = () => {
    const navigate = useNavigate();
    const { loginWithGoogle } = useAuth();

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [serverError, setServerError] = useState("");
    const [googleLoading, setGoogleLoading] = useState(false);

    const {
        register,
        handleSubmit,
        watch,
        formState: { errors, isSubmitting }
    } = useForm();

    const password = watch("password");

    const onSubmit = async (data) => {
        setServerError("");

        try {
            const { confirmPassword, ...userData } = data;

            await registerUser(userData);

            navigate("/verify-email", {
                state: { email: data.email }
            });
        } catch (error) {
            setServerError(
                error.response?.data?.message ||
                "Registration failed. Please try again."
            );
        }
    };

    const handleGoogleSuccess = async (credentialResponse) => {
        setServerError("");

        try {
            if (!credentialResponse.credential) {
                throw new Error("Google authentication failed.");
            }

            setGoogleLoading(true);

            await loginWithGoogle(credentialResponse.credential);

            navigate("/main");
        } catch (error) {
            setServerError(
                error.response?.data?.message ||
                error.message ||
                "Google registration failed. Please try again."
            );
        } finally {
            setGoogleLoading(false);
        }
    };

    const handleGoogleError = () => {
        setServerError("Google authentication failed. Please try again.");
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
                        Your journey
                        <br />
                        starts here.
                        <br />
                        <span className="text-violet-300">
                            Create with AI.
                        </span>
                    </h2>

                    <p className="text-violet-200 mt-6 text-lg leading-relaxed">
                        Create your account and unlock a smarter
                        way to learn, explore and bring your ideas
                        to life.
                    </p>
                </div>

                <p className="text-sm text-violet-300">
                    © 2026 Apna GPT. All rights reserved.
                </p>
            </div>

            {/* Right Section */}
            <div className="w-full lg:w-1/2 flex items-center justify-center px-6 py-10">

                <div className="w-full max-w-md">

                    <div className="mb-8">
                        <h2 className="text-3xl font-bold text-gray-900">
                            Create an account
                        </h2>

                        <p className="text-gray-500 mt-2">
                            Get started with your personal AI workspace.
                        </p>
                    </div>

                    <form
                        onSubmit={handleSubmit(onSubmit)}
                        className="space-y-4"
                    >

                        {/* Full Name */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Full name
                            </label>

                            <input
                                type="text"
                                placeholder="Enter your full name"
                                {...register("name", {
                                    required: "Full name is required",
                                    minLength: {
                                        value: 3,
                                        message: "Name must contain at least 3 characters"
                                    }
                                })}
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-100 transition"
                            />

                            {errors.name && (
                                <p className="text-sm text-red-600 mt-1">
                                    {errors.name.message}
                                </p>
                            )}
                        </div>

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
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-100 transition"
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
                                    placeholder="Create a password"
                                    {...register("password", {
                                        required: "Password is required",
                                        minLength: {
                                            value: 6,
                                            message: "Password must contain at least 6 characters"
                                        }
                                    })}
                                    className="w-full px-4 py-3 pr-16 border border-gray-200 rounded-xl outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-100 transition"
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-violet-600"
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

                        {/* Confirm Password */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Confirm password
                            </label>

                            <div className="relative">
                                <input
                                    type={showConfirmPassword ? "text" : "password"}
                                    placeholder="Confirm your password"
                                    {...register("confirmPassword", {
                                        required: "Please confirm your password",
                                        validate: (value) =>
                                            value === password ||
                                            "Passwords do not match"
                                    })}
                                    className="w-full px-4 py-3 pr-16 border border-gray-200 rounded-xl outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-100 transition"
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-violet-600"
                                >
                                    {showConfirmPassword ? "Hide" : "Show"}
                                </button>
                            </div>

                            {errors.confirmPassword && (
                                <p className="text-sm text-red-600 mt-1">
                                    {errors.confirmPassword.message}
                                </p>
                            )}
                        </div>

                        {/* Server Error */}
                        {serverError && (
                            <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg p-3">
                                {serverError}
                            </p>
                        )}

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={isSubmitting || googleLoading}
                            className="w-full bg-violet-700 hover:bg-violet-800 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold py-3.5 rounded-xl transition duration-200 shadow-lg shadow-violet-200"
                        >
                            {isSubmitting ? "Creating account..." : "Create account"}
                        </button>

                    </form>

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

                    {/* Google Button */}
                    <div className="flex justify-center">
                        <div className="w-full">
                            {googleLoading ? (
                                <div className="w-full text-center border border-gray-200 rounded-xl py-3.5 text-gray-500">
                                    Creating account with Google...
                                </div>
                            ) : (
                                <GoogleLogin
                                    onSuccess={handleGoogleSuccess}
                                    onError={handleGoogleError}
                                    theme="outline"
                                    size="large"
                                    text="continue_with"
                                    shape="rectangular"
                                    width="100%"
                                />
                            )}
                        </div>
                    </div>

                    <p className="text-center text-gray-500 mt-7 text-sm">
                        Already have an account?{" "}
                        <Link
                            to="/login"
                            className="text-violet-700 font-semibold hover:text-violet-900"
                        >
                            Sign in
                        </Link>
                    </p>

                </div>
            </div>
        </div>
    );
};

export default RegisterPage;
