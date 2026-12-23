import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useNavigate, Link } from "react-router-dom";
import { z } from "zod";

import { handleResponse } from "../../../../utils/handleErrors";
import { loginUser } from "../api/Login.api";
import GoogleAuthButton from "../../googleAuth/GoogleLoginButton";
import { AuthShell, Field, OrDivider, SubmitButton, ACCENT } from "../../components/AuthShell";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

type LoginData = z.infer<typeof loginSchema>;

const Login = () => {
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginData>({
    resolver: zodResolver(loginSchema),
  });

  const { mutate, isPending } = useMutation({
    mutationFn: loginUser,
    onSuccess: (data) => {
      handleResponse({
        successCondition: true,
        successMsg: data.message || "Login successful",
      });
      localStorage.setItem("token", data.token);
      localStorage.setItem("leafline_user", JSON.stringify(data.user));
      navigate("/dashboard");
    },
    onError: (error) => handleResponse({ error }),
  });

  const onSubmit = (values: LoginData) => mutate(values);

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Log in to continue studying"
      heading="Pick up where you left off."
      text="Your subjects, notes, library and projects are right where you left them."
    >
      <GoogleAuthButton />
      <OrDivider />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Field
          label="Email"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          reg={register("email")}
          error={errors.email?.message}
        />
        <Field
          label="Password"
          type="password"
          placeholder="Your password"
          autoComplete="current-password"
          reg={register("password")}
          error={errors.password?.message}
          action={
            <Link to="/auth/forgot-password" className="text-xs hover:underline" style={{ color: ACCENT }}>
              Forgot password?
            </Link>
          }
        />
        <SubmitButton pending={isPending}>Log in</SubmitButton>
      </form>

      <p className="mt-8 text-center text-sm text-white/50">
        New to LeafLine?{" "}
        <Link to="/auth/signup" className="font-medium text-white hover:underline">
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
};

export default Login;