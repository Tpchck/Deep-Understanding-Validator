'use server';

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export async function signIn(formData: FormData) {
    const email = formData.get("email");
    const password = formData.get("password");
    if (typeof email !== 'string' || typeof password !== 'string') {
        return { error: 'Email and password are required.' };
    }

    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
    });

    if (error) {
        return { error: error.message };
    }

    redirect("/dashboard");
}

export async function signUp(formData: FormData) {
    const email = formData.get("email");
    const password = formData.get("password");
    if (typeof email !== 'string' || typeof password !== 'string') {
        return { error: 'Email and password are required.' };
    }

    const supabase = await createClient();
    const { error } = await supabase.auth.signUp({
        email,
        password,
    });

    if (error) {
        return { error: error.message };
    }

    // return email so the client can show "confirm your email" popup before redirecting
    return { success: true, email };
}

export async function signInWithGoogle() {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
            redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"}/api/auth/callback`,
        },
    });

    if (error) {
        throw new Error(error.message);
    }

    redirect(data.url);
}

/** Guest mode: a Supabase anonymous user with lower daily limits. */
export async function signInAsGuest() {
    const supabase = await createClient();
    const { error } = await supabase.auth.signInAnonymously();

    if (error) {
        console.error("[auth] Anonymous sign-in failed:", error.message);
        redirect(`/login?error=${encodeURIComponent("Guest mode is unavailable right now. Please sign in or create an account.")}`);
    }

    redirect("/dashboard/new");
}

export async function signOut() {
    const supabase = await createClient();
    await supabase.auth.signOut();
    redirect("/login");
}
