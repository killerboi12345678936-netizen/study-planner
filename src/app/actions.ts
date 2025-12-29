"use server"

import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
} from "firebase/auth"
import { redirect } from "next/navigation"
import { initializeFirebase } from "@/firebase"

export async function login(formData: FormData) {
  const email = formData.get("email") as string
  const password = formData.get("password") as string

  if (!email || !password) {
    return
  }
  const { auth } = initializeFirebase()
  try {
    await signInWithEmailAndPassword(auth, email, password)
    redirect("/dashboard")
  } catch (e: any) {
    if (e.code === "auth/invalid-credential") {
      redirect("/?error=invalid-credential")
    }
    console.error(e)
    redirect(`/?error=${e.code}`)
  }
}

export async function register(formData: FormData) {
  const email = formData.get("email") as string
  const password = formData.get("password") as string

  if (!email || !password) {
    return
  }

  const { auth } = initializeFirebase()
  try {
    await createUserWithEmailAndPassword(auth, email, password)
    redirect("/dashboard")
  } catch (e: any) {
    console.error(e)
    redirect(`/register?error=${e.code}`)
  }
}

export async function logout() {
  const { auth } = initializeFirebase()
  await auth.signOut()
  redirect("/")
}