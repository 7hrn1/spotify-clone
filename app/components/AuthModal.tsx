"use client"

import { useSupabase } from "@/providers/SupabaseProvider";
import { useRouter } from "next/navigation";
import { Auth } from "@supabase/auth-ui-react";
import { ThemeSupa } from "@supabase/auth-ui-shared";

import Modal from "@/app/components/Modal";
import useAuthModal from "@/hooks/useAuthModal";
import { useEffect } from "react";
import { useUser } from "@/hooks/useUser";

const AuthModal = () => {

    const { supabase } = useSupabase();
    const router = useRouter();
    const { user } = useUser();
    const { onClose, isOpen } = useAuthModal();

    const onChange = (open: boolean) => {
        if (!open) {
            onClose();
        }
    }

    useEffect(() => {
        if (user) {
            router.refresh();
            onClose();
        }
    }, [user, router, onClose])

    return (
        <Modal
            title="Welcome Back"
            description="Login to your account"
            isOpen={isOpen}
            onChange={onChange}
        >
            <Auth
                theme="dark"
                magicLink
                providers={["github", "google", "apple"]}
                supabaseClient={supabase}
                appearance={{
                    theme: ThemeSupa,
                    variables: {
                        default: {
                            colors: {
                                brand: "#404040",
                                brandAccent: "#22c55e",
                            },
                        },
                    },
                }}
            />
        </Modal>
    )
}

export default AuthModal;
