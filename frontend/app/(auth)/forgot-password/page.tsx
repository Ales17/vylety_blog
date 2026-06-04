"use client";

import { useState, useEffect, FormEvent } from "react";
import Input from "@/components/Input";
import Button from "@/components/Button";
import { z } from "zod";
import MessageBox from "@/components/MessageBox";

const forgotPasswordSchema = z.object({
  email: z.email({ error: "Chybný formát e-mailu." }),
});

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  const [msg, setMsg] = useState("");
  const [isMessageVisible, setIsMessageVisible] = useState(false);

  useEffect(() => {
    if (cooldown > 0) {
      const timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [cooldown]);

  const resetMessageBox = () => {
    setMsg("");
    setIsMessageVisible(false);
  };

  const activateMessage = (text: string) => {
    setMsg(text);
    setIsMessageVisible(true);
  };

  const handleResetBtn = async (e: FormEvent) => {
    // Toto nyní funguje správně, jelikož je spouštěno z <form>
    e.preventDefault();

    if (cooldown > 0) return;

    setIsLoading(true);
    resetMessageBox();

    const result = forgotPasswordSchema.safeParse({ email: email });

    if (!result.success) {
      setIsLoading(false);
      // Zod nyní vždy vrátí hlášku "Chybný formát e-mailu." nebo fallback
      const errorMsg =
        result.error.issues[0]?.message || "Vyplňte správně všechna pole.";
      activateMessage(errorMsg);
      return;
    }

    try {
      const response = await fetch("/api/forgot-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: email }),
      });

      if (!response.ok) {
        throw new Error("Failed to send password reset email");
      }

      activateMessage(
        "Instrukce pro obnovení hesla byly odeslány na váš e-mail.",
      );
      setCooldown(2);
    } catch (err) {
      activateMessage("Nesprávný e-mail.");
      setCooldown(5);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white flex flex-col w-full">
      <h1 className="mb-2 text-center">Zapomenuté heslo</h1>

      {isMessageVisible && (
        <MessageBox text={msg} closeFun={() => resetMessageBox()} />
      )}

      {/* 2. Formulář správně odchytává FormEvent a umožňuje Enter */}
      <form onSubmit={handleResetBtn}>
        <div className="mb-2">
          <label htmlFor="email">E-mail</label>
        </div>
        <div className="mb-4">
          <Input
            type="email"
            onChange={(e: any) => setEmail(e?.target?.value ?? e)}
            placeholder="jan@novak.cz"
            id="email"
            name="email"
            disabled={isLoading}
          />
        </div>

        <div>
          <Button
            type="submit"
            label={isLoading ? "Načítání..." : "OK"}
            disabled={isLoading || cooldown > 0}
          />
        </div>
      </form>
    </div>
  );
}
