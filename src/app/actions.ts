"use server"

import { redirect } from "next/navigation"

export async function login(formData: FormData) {
  const email = formData.get("email")
  // In a real app, you would validate credentials against a database.
  console.log(`Simulating login for: ${email}`)
  redirect("/dashboard")
}

export async function register(formData: FormData) {
  const email = formData.get("email")
  const password = formData.get("password")
  // In a real app, you would create a new user in the database.
  // Ensure password hashing is used.
  console.log(`Simulating registration for: ${email}`)
  redirect("/dashboard")
}

export async function logout() {
  // In a real app, you would invalidate the user's session.
  console.log("Simulating logout")
  redirect("/")
}
