
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";

interface FiltersProps {
    cuisines: string[];
    selectedCuisines: string[];
    onCuisineChange: (cuisine: string) => void;
    priceRange: number[];
    onPriceRangeChange: (value: number[]) => void;
    onClearFilters: () => void;
}

export const RestaurantFilters = ({
    cuisines,
    selectedCuisines,
    onCuisineChange,
    priceRange,
    onPriceRangeChange,
    onClearFilters,
}: FiltersProps) => {
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Filters</h3>
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={onClearFilters}
                    className="text-orange-500 hover:text-orange-600"
                >
                    Clear all
                </Button>
            </div>

            <Accordion type="single" collapsible defaultValue="cuisines" className="w-full">
                <AccordionItem value="cuisines">
                    <AccordionTrigger>Cuisines</AccordionTrigger>
                    <AccordionContent>
                        <div className="space-y-2">
                            {cuisines.map((cuisine) => (
                                <div key={cuisine} className="flex items-center space-x-2">
                                    <Checkbox
                                        id={cuisine}
                                        checked={selectedCuisines.includes(cuisine)}
                                        onCheckedChange={() => onCuisineChange(cuisine)}
                                    />
                                    <Label
                                        htmlFor={cuisine}
                                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                                    >
                                        {cuisine}
                                    </Label>
                                </div>
                            ))}
                        </div>
                    </AccordionContent>
                </AccordionItem>

                <AccordionItem value="price">
                    <AccordionTrigger>Price Range</AccordionTrigger>
                    <AccordionContent>
                        <div className="px-2 py-4">
                            <Slider
                                defaultValue={[0, 100]}
                                max={100}
                                step={1}
                                value={priceRange}
                                onValueChange={onPriceRangeChange}
                                className="my-4"
                            />
                            <div className="flex justify-between text-sm text-gray-500">
                                <span>Low</span>
                                <span>High</span>
                            </div>
                        </div>
                    </AccordionContent>
                </AccordionItem>
            </Accordion>
        </div>
    );
};
