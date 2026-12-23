import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useNavigate, Link } from "react-router-dom";
import { z } from "zod";

import { registerUser } from "../api/register.api";
import { handleResponse } from "../../../../utils/handleErrors";
import GoogleAuthButton from "../../googleAuth/GoogleLoginButton";
import { AuthShell, Field, OrDivider, SubmitButton } from "../../components/AuthShell";

// Validation schema
const registerSchema = z
  .object({
    name: z.string().min(1, "Full name is required"),
    email: z.string().email("Enter a valid email"),
    password: z.string().min(6, "Min 6 characters"),
    confirmPassword: z.string().min(6, "Min 6 characters"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords must match",
    path: ["confirmPassword"],
  });

type RegisterData = z.infer<typeof registerSchema>;

const Register = () => {
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<RegisterData>({
    resolver: zodResolver(registerSchema),
  });

  const { mutate, isPending } = useMutation({
    mutationFn: registerUser,
    onSuccess: (data) => {
      const email = data?.user?.email;

      if (email) {
        localStorage.setItem("verifyEmail", email);
        navigate("/auth/verify-email", { state: { email } });
      }

      handleResponse({
        successCondition: true,
        successMsg: "Account created ✅ Check your email",
      });

      reset();
    },
    onError: (error) => handleResponse({ error }),
  });

  // The API requires an account type; the form no longer asks for one.
  const onSubmit = (values: RegisterData) => {
    const payload = { ...values, accountType: "Education" };
    mutate(payload);
  };

  return (
    <AuthShell
      title="Welcome to LeafLine"
      subtitle="Create your account to get started"
      heading="Your study life, in one place."
      text="Create an account to keep notes by subject, find past questions and plan projects with your team."
    >
      <GoogleAuthButton />
      <OrDivider />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Field label="Full name" placeholder="Your name" autoComplete="name" reg={register("name")} error={errors.name?.message} />
        <Field label="Email" type="email" placeholder="you@example.com" autoComplete="email" reg={register("email")} error={errors.email?.message} />

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Password" type="password" placeholder="Min. 6 characters" autoComplete="new-password" reg={register("password")} error={errors.password?.message} />
          <Field label="Confirm password" type="password" placeholder="Repeat it" autoComplete="new-password" reg={register("confirmPassword")} error={errors.confirmPassword?.message} />
        </div>

        <SubmitButton pending={isPending}>Create account</SubmitButton>
      </form>

      <p className="mt-8 text-center text-sm text-white/50">
        Already registered?{" "}
        <Link to="/auth/login" className="font-medium text-white hover:underline">
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
};

export default Register;