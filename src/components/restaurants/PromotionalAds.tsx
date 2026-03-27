
import React from "react";
import { useAdvertisements } from "@/hooks/useMarketing";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export const PromotionalAds = () => {
    const { data: ads, isLoading } = useAdvertisements();

    if (isLoading) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                <Skeleton className="w-full h-48 rounded-xl" />
                <Skeleton className="w-full h-48 rounded-xl" />
            </div>
        );
    }

    if (!ads || ads.length === 0) {
        return null;
    }

    // If there are more than 4, take top 4
    const displayAds = ads.slice(0, 4);

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4 mb-8">
            {displayAds.map((ad) => (
                <Card key={ad.id} className="border-0 shadow-md overflow-hidden rounded-xl cursor-pointer hover:shadow-lg transition-transform hover:-translate-y-1">
                    <CardContent className="p-0 relative aspect-[16/9]">
                        <img
                            src={ad.image_url}
                            alt={ad.title}
                            className="object-cover w-full h-full"
                            onClick={() => {
                                if (ad.target_url) {
                                    window.location.href = ad.target_url;
                                }
                            }}
                        />
                        <div className="absolute bottom-0 left-0 right-0 bg-black/50 p-2 text-white text-sm font-medium opacity-0 hover:opacity-100 transition-opacity">
                            {ad.title}
                        </div>
                    </CardContent>
                </Card>
            ))}
        </div>
    );
};
