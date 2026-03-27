
import { useState } from "react";
import { Plus, Pencil, Trash2, Tag, Percent, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useRestaurants } from "@/hooks/useRestaurants";
import { useRestaurantOffers, useCreateOffer, useUpdateOffer, useDeleteOffer, Offer } from "@/hooks/useOffers";
import { format } from "date-fns";

export default function DashboardOffers() {
    const { toast } = useToast();
    const { data: restaurants } = useRestaurants();
    const restaurantId = restaurants?.[0]?.id;

    const { data: offers, isLoading } = useRestaurantOffers(restaurantId);
    const createOffer = useCreateOffer();
    const updateOffer = useUpdateOffer();
    const deleteOffer = useDeleteOffer();

    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [selectedOffer, setSelectedOffer] = useState<Offer | null>(null);

    const [formData, setFormData] = useState({
        code: "",
        description: "",
        discount_type: "percentage",
        discount_value: 0,
        min_order_value: 0,
        max_discount_value: 0,
        is_active: true,
        expires_at: "",
    });

    const resetForm = () => {
        setFormData({
            code: "",
            description: "",
            discount_type: "percentage",
            discount_value: 0,
            min_order_value: 0,
            max_discount_value: 0,
            is_active: true,
            expires_at: "",
        });
    };

    const handleAdd = async () => {
        if (!restaurantId) return;

        // Validate code
        if (!formData.code || formData.code.trim() === "") {
            toast({ title: "Error", description: "Promo code is required", variant: "destructive" });
            return;
        }

        await createOffer.mutateAsync({
            ...formData,
            code: formData.code.toUpperCase(),
            restaurant_id: restaurantId,
            expires_at: formData.expires_at || null,
        });
        setIsAddDialogOpen(false);
        resetForm();
    };

    const handleEdit = async () => {
        if (!selectedOffer || !restaurantId) return;
        await updateOffer.mutateAsync({
            id: selectedOffer.id,
            restaurantId,
            updates: {
                ...formData,
                code: formData.code.toUpperCase(),
                expires_at: formData.expires_at || null,
            },
        });
        setIsEditDialogOpen(false);
        setSelectedOffer(null);
        resetForm();
    };

    const handleDelete = async () => {
        if (!selectedOffer || !restaurantId) return;
        await deleteOffer.mutateAsync({ id: selectedOffer.id, restaurantId });
        setIsDeleteDialogOpen(false);
        setSelectedOffer(null);
    };

    const openEditDialog = (offer: Offer) => {
        setSelectedOffer(offer);
        setFormData({
            code: offer.code,
            description: offer.description || "",
            discount_type: offer.discount_type,
            discount_value: offer.discount_value,
            min_order_value: offer.min_order_value || 0,
            max_discount_value: offer.max_discount_value || 0,
            is_active: offer.is_active,
            expires_at: offer.expires_at ? new Date(offer.expires_at).toISOString().split('T')[0] : "",
        });
        setIsEditDialogOpen(true);
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold">Offers & Coupons</h2>
                    <p className="text-muted-foreground">Create and manage discounts for your customers</p>
                </div>
                <Button onClick={() => setIsAddDialogOpen(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Create Offer
                </Button>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Tag className="h-5 w-5" />
                        Active Coupons
                    </CardTitle>
                    <CardDescription>Coupouns that customers can use during checkout</CardDescription>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <div className="text-center py-8">Loading offers...</div>
                    ) : !offers || offers.length === 0 ? (
                        <div className="text-center py-8 text-muted-foreground">
                            No offers created yet. Create your first coupon to attract more customers.
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Code</TableHead>
                                    <TableHead>Discount</TableHead>
                                    <TableHead>Min. Order</TableHead>
                                    <TableHead>Expires</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {offers.map((offer) => (
                                    <TableRow key={offer.id}>
                                        <TableCell className="font-bold text-primary">{offer.code}</TableCell>
                                        <TableCell>
                                            {offer.discount_type === "percentage" ? (
                                                <span className="flex items-center gap-1">
                                                    <Percent className="h-3 w-3" /> {offer.discount_value}%
                                                </span>
                                            ) : (
                                                <span>₹{offer.discount_value} OFF</span>
                                            )}
                                        </TableCell>
                                        <TableCell>₹{offer.min_order_value || 0}</TableCell>
                                        <TableCell>
                                            {offer.expires_at ? (
                                                <span className="flex items-center gap-1 text-xs">
                                                    <Calendar className="h-3 w-3" /> {format(new Date(offer.expires_at), "MMM d, yyyy")}
                                                </span>
                                            ) : (
                                                "Never"
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={offer.is_active ? "default" : "secondary"}>
                                                {offer.is_active ? "Active" : "Inactive"}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => openEditDialog(offer)}
                                                >
                                                    <Pencil className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => {
                                                        setSelectedOffer(offer);
                                                        setIsDeleteDialogOpen(true);
                                                    }}
                                                >
                                                    <Trash2 className="h-4 w-4 text-destructive" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>

            {/* Add Offer Dialog */}
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>Create New Offer</DialogTitle>
                        <DialogDescription>Setup a new discount code for your restaurant</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="code">Promo Code</Label>
                            <Input
                                id="code"
                                placeholder="e.g. WELCOME50"
                                value={formData.code}
                                onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="discount_type">Type</Label>
                                <Select
                                    value={formData.discount_type}
                                    onValueChange={(value) => setFormData({ ...formData, discount_type: value })}
                                >
                                    <SelectTrigger id="discount_type">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="percentage">Percentage (%)</SelectItem>
                                        <SelectItem value="fixed">Fixed Amount (₹)</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="discount_value">Value</Label>
                                <Input
                                    id="discount_value"
                                    type="number"
                                    value={formData.discount_value}
                                    onChange={(e) => setFormData({ ...formData, discount_value: Number(e.target.value) })}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="min_order">Min Order (₹)</Label>
                                <Input
                                    id="min_order"
                                    type="number"
                                    value={formData.min_order_value}
                                    onChange={(e) => setFormData({ ...formData, min_order_value: Number(e.target.value) })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="max_discount">Max Discount (₹)</Label>
                                <Input
                                    id="max_discount"
                                    type="number"
                                    placeholder="0 for no limit"
                                    value={formData.max_discount_value}
                                    onChange={(e) => setFormData({ ...formData, max_discount_value: Number(e.target.value) })}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="expires_at">Expiry Date</Label>
                            <Input
                                id="expires_at"
                                type="date"
                                value={formData.expires_at}
                                onChange={(e) => setFormData({ ...formData, expires_at: e.target.value })}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="description">Description</Label>
                            <Textarea
                                id="description"
                                placeholder="Briefly describe this offer..."
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            />
                        </div>

                        <div className="flex items-center space-x-2">
                            <input
                                type="checkbox"
                                id="is_active"
                                checked={formData.is_active}
                                onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                                className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary"
                            />
                            <Label htmlFor="is_active">Make this offer active immediately</Label>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>Cancel</Button>
                        <Button onClick={handleAdd}>Create Offer</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Edit Offer Dialog */}
            <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>Edit Offer</DialogTitle>
                        <DialogDescription>Update the details of your coupon</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="edit-code">Promo Code</Label>
                            <Input
                                id="edit-code"
                                value={formData.code}
                                onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="edit-discount_type">Type</Label>
                                <Select
                                    value={formData.discount_type}
                                    onValueChange={(value) => setFormData({ ...formData, discount_type: value })}
                                >
                                    <SelectTrigger id="edit-discount_type">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="percentage">Percentage (%)</SelectItem>
                                        <SelectItem value="fixed">Fixed Amount (₹)</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="edit-discount_value">Value</Label>
                                <Input
                                    id="edit-discount_value"
                                    type="number"
                                    value={formData.discount_value}
                                    onChange={(e) => setFormData({ ...formData, discount_value: Number(e.target.value) })}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="edit-min_order">Min Order (₹)</Label>
                                <Input
                                    id="edit-min_order"
                                    type="number"
                                    value={formData.min_order_value}
                                    onChange={(e) => setFormData({ ...formData, min_order_value: Number(e.target.value) })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="edit-max_discount">Max Discount (₹)</Label>
                                <Input
                                    id="edit-max_discount"
                                    type="number"
                                    value={formData.max_discount_value}
                                    onChange={(e) => setFormData({ ...formData, max_discount_value: Number(e.target.value) })}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="edit-expires_at">Expiry Date</Label>
                            <Input
                                id="edit-expires_at"
                                type="date"
                                value={formData.expires_at}
                                onChange={(e) => setFormData({ ...formData, expires_at: e.target.value })}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="edit-description">Description</Label>
                            <Textarea
                                id="edit-description"
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            />
                        </div>

                        <div className="flex items-center space-x-2">
                            <input
                                type="checkbox"
                                id="edit-is_active"
                                checked={formData.is_active}
                                onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                                className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary"
                            />
                            <Label htmlFor="edit-is_active">Offer is active</Label>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>Cancel</Button>
                        <Button onClick={handleEdit}>Save Changes</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Delete Offer</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete the promo code "{selectedOffer?.code}"? This action cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>Cancel</Button>
                        <Button variant="destructive" onClick={handleDelete}>Delete</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
