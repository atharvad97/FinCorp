import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Signup() {
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    name: "",
    age: "",
    occupation: "",
    income: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (key, value) => {
    setForm({ ...form, [key]: value });
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError("");

    // Simple client-side validation
    if (!form.username || !form.email || !form.password) {
      setError("Username, email, and password are required.");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("https://backend-314485200500.europe-west1.run.app/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

    // try {
    //   const res = await fetch("http://localhost:8000/signup", {
    //     method: "POST",
    //     headers: { "Content-Type": "application/json" },
    //     body: JSON.stringify(form),
    //   });

      const data = await res.json();
      if (res.ok) {
        alert("Signup successful. Please login.");
        navigate("/");
      } else {
        setError(data.detail || "Signup failed");
      }
    } catch (err) {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-lime-100 px-4">
      <div className="bg-white shadow-lg rounded-xl w-full max-w-lg p-8 space-y-6">
        <h1 className="text-3xl font-bold text-center text-green-700">Create Your Account</h1>

        {error && (
          <div className="text-red-600 bg-red-100 border border-red-300 rounded px-4 py-2 text-sm">
            {error}
          </div>
        )}

        {Object.entries(form).map(([key, value]) => (
          <div key={key}>
            <label className="block text-sm font-semibold capitalize text-gray-600 mb-1">
              {key === "income" ? "Monthly Income" : key}
            </label>
            <input
              type={key === "password" ? "password" : "text"}
              placeholder={key}
              value={value}
              onChange={(e) => handleChange(key, e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400"
            />
          </div>
        ))}

        <button
          onClick={handleSubmit}
          disabled={loading}
          className={`w-full py-2 rounded-lg text-white font-semibold transition ${
            loading ? "bg-green-300 cursor-not-allowed" : "bg-green-600 hover:bg-green-700"
          }`}
        >
          {loading ? "Creating account..." : "Sign Up"}
        </button>

        <p className="text-sm text-center">
          Already have an account?{" "}
          <span
            onClick={() => navigate("/")}
            className="text-green-600 hover:underline cursor-pointer"
          >
            Login
          </span>
        </p>
      </div>
    </div>
  );
}
