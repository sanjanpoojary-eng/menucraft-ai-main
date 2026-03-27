
import React, { useState, useEffect } from "react";
import { useOffers } from "@/hooks/useMarketing";
import { X, Tag } from "lucide-react";

export const OffersTicker = () => {
    const { data: offers, isLoading } = useOffers();
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isVisible, setIsVisible] = useState(true);

    useEffect(() => {
        if (!offers || offers.length <= 1) return;

        const interval = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % offers.length);
        }, 5000);

        return () => clearInterval(interval);
    }, [offers]);

    if (isLoading || !offers || offers.length === 0 || !isVisible) {
        return null;
    }

    const currentOffer = offers[currentIndex];

    return (
        <div className="bg-gradient-to-r from-orange-500 to-red-600 text-white py-2 px-4 relative transition-all duration-500 ease-in-out">
            <div className="container mx-auto flex items-center justify-center text-sm font-medium">
                <Tag className="w-4 h-4 mr-2 animate-bounce" />
                <span className="mr-2">
                    {currentOffer.description || "Limited Time Offer!"}
                </span>
                <span className="bg-white text-orange-600 px-2 py-0.5 rounded font-bold uppercase tracking-wide border border-orange-200 shadow-sm">
                    {currentOffer.code}
                </span>
            </div>
            <button
                onClick={() => setIsVisible(false)}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 hover:text-orange-200 transition-colors"
            >
                <X className="w-4 h-4" />
            </button>
        </div>
    );
};
