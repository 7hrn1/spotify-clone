"use client"

import { useState, useEffect } from "react";

import AuthModal from "@/app/components/AuthModal"
import UploadModal from "@/app/components/UploadModal";
import SubscribeModal from "@/app/components/SubscribeModal";
import { ProductWithPrice } from "@/types";

interface ModalProviderProps {
    products: ProductWithPrice[];
}

const ModalProvider = ({products}: ModalProviderProps) => {
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    if (!isMounted) {
        return null;
    }

    return (
        <>
            <AuthModal />
            <UploadModal />
            <SubscribeModal products={products}/>
        </>
    )
}

export default ModalProvider;
