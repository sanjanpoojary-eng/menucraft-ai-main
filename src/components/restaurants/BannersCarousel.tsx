
import React, { useEffect } from "react";
import { useBanners } from "@/hooks/useMarketing";
import {
    Carousel,
    CarouselContent,
    CarouselItem,
    CarouselNext,
    CarouselPrevious,
    type CarouselApi,
} from "@/components/ui/carousel";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export const BannersCarousel = () => {
    const { data: banners, isLoading } = useBanners();
    const [api, setApi] = React.useState<CarouselApi>();

    // Simple auto-play
    useEffect(() => {
        if (!api) {
            return;
        }

        const intervalId = setInterval(() => {
            api.scrollNext();
        }, 4000);

        return () => clearInterval(intervalId);
    }, [api]);

    if (isLoading) {
        return (
            <div className="w-full h-48 md:h-64 mb-8">
                <Skeleton className="w-full h-full rounded-xl" />
            </div>
        );
    }

    if (!banners || banners.length === 0) {
        return null;
    }

    return (
        <div className="w-full mb-8">
            <Carousel
                setApi={setApi}
                className="w-full"
                opts={{
                    align: "start",
                    loop: true,
                }}
            >
                <CarouselContent>
                    {banners.map((banner) => (
                        <CarouselItem key={banner.id} className="basis-full md:basis-1/2 lg:basis-1/3">
                            <div className="p-1">
                                <Card className="border-0 shadow-md overflow-hidden rounded-xl cursor-pointer hover:shadow-lg transition-shadow">
                                    <CardContent className="flex items-center justify-center p-0 relative aspect-[2/1] md:aspect-[5/2] lg:aspect-[3/1]">
                                        <img
                                            src={banner.image_url}
                                            alt={banner.title}
                                            className="object-cover w-full h-full"
                                            onClick={() => {
                                                if (banner.link_url) {
                                                    window.location.href = banner.link_url;
                                                }
                                            }}
                                        />
                                    </CardContent>
                                </Card>
                            </div>
                        </CarouselItem>
                    ))}
                </CarouselContent>
                {banners.length > 1 && <CarouselPrevious className="left-2" />}
                {banners.length > 1 && <CarouselNext className="right-2" />}
            </Carousel>
        </div>
    );
};
