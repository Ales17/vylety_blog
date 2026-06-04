"use client";

import { useState, useEffect, FormEvent } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Input from "@/components/Input";
import Button from "@/components/Button";
import { z } from "zod";
import MessageBox from "@/components/MessageBox";

// Zod validace pro hesla (shoda a minimální délka)
const resetPasswordSchema = z
  .object({
    password: z.string().min(6, { message: "Heslo musí mít alespoň 6 znaků." }),
    passwordConfirmation: z.string(),
  })
  .refine((data) => data.password === data.passwordConfirmation, {
    message: "Zadaná hesla se neshodují.",
    path: ["passwordConfirmation"],
  });

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const [isMessageVisible, setIsMessageVisible] = useState(false);

  const searchParams = useSearchParams();
  const router = useRouter();

  // Získáme parametr ?code=... z URL
  const code = searchParams.get("code");

  const resetMessageBox = () => {
    setMsg("");
    setIsMessageVisible(false);
  };

  const activateMessage = (text: string) => {
    setMsg(text);
    setIsMessageVisible(true);
  };

  const handleResetBtn = async (e: FormEvent) => {
    e.preventDefault();

    if (!code) {
      activateMessage(
        "Chybí autorizační kód. Zkuste odkaz z e-mailu otevřít znovu.",
      );
      return;
    }

    setIsLoading(true);
    resetMessageBox();

    const result = resetPasswordSchema.safeParse({
      password,
      passwordConfirmation,
    });

    if (!result.success) {
      setIsLoading(false);
      const errorMsg =
        result.error.issues[0]?.message || "Zkontrolujte zadaná data.";
      activateMessage(errorMsg);
      return;
    }

    try {
      const response = await fetch("/api/reset-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          code,
          password,
          passwordConfirmation,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to reset password");
      }

      activateMessage(
        "Heslo bylo úspěšně změněno. Za malou chvíli budete přesměrováni.",
      );

      // Přesměrování na přihlášení po úspěchu
      setTimeout(() => {
        router.push("/login");
      }, 3000);
    } catch (err) {
      activateMessage(
        "Změna hesla selhala. Odkaz pravděpodobně vypršel, vyžádejte si nový.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white flex flex-col w-full">
      <h1 className="mb-2 text-center">Nové heslo</h1>

      {isMessageVisible && (
        <MessageBox text={msg} closeFun={() => resetMessageBox()} />
      )}

      <form onSubmit={handleResetBtn}>
        <div className="mb-2">
          <label htmlFor="password">Nové heslo</label>
        </div>
        <div className="mb-4">
          <Input
            type="password"
            onChange={(e: any) => setPassword(e?.target?.value ?? e)}
            placeholder="********"
            id="password"
            name="password"
            disabled={isLoading}
          />
        </div>

        <div className="mb-2">
          <label htmlFor="passwordConfirmation">Potvrzení hesla</label>
        </div>
        <div className="mb-4">
          <Input
            type="password"
            onChange={(e: any) =>
              setPasswordConfirmation(e?.target?.value ?? e)
            }
            placeholder="********"
            id="passwordConfirmation"
            name="passwordConfirmation"
            disabled={isLoading}
          />
        </div>

        <div>
          <Button
            type="submit"
            label={isLoading ? "Ukládám..." : "Změnit heslo"}
            disabled={isLoading || !code}
          />
        </div>
      </form>
    </div>
  );
}
