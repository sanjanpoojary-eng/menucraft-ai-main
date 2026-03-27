
import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from "@/components/ui/table";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Search,
    Plus,
    Edit,
    Trash2,
    Tag,
    Percent,
    DollarSign
} from "lucide-react";
import { useAdminOffers, useCreateOffer, useUpdateOffer, useDeleteOffer, useAdminRestaurants } from "@/hooks/useAdmin";
import AdminLayout from "@/components/admin/AdminLayout";

const AdminOffers = () => {
    const [searchTerm, setSearchTerm] = useState("");
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [currentOffer, setCurrentOffer] = useState<any>(null);

    // New offer state
    const [newOffer, setNewOffer] = useState({
        code: "",
        description: "",
        discount_type: "percentage",
        discount_value: 0,
        min_order_value: 0,
        max_discount_value: 0,
        restaurant_id: "global", // "global" means null in DB
        is_active: true
    });

    const { data: offers, isLoading, error } = useAdminOffers();
    const { data: restaurants } = useAdminRestaurants();
    const createOffer = useCreateOffer();
    const updateOffer = useUpdateOffer();
    const deleteOffer = useDeleteOffer();

    const filteredOffers = offers?.filter((offer: any) =>
        offer.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        offer.description?.toLowerCase().includes(searchTerm.toLowerCase())
    ) || [];

    const handleCreate = async () => {
        try {
            const offerData = {
                ...newOffer,
                restaurant_id: newOffer.restaurant_id === "global" ? null : newOffer.restaurant_id
            };

            await createOffer.mutateAsync(offerData);
            setIsCreateDialogOpen(false);
            setNewOffer({
                code: "",
                description: "",
                discount_type: "percentage",
                discount_value: 0,
                min_order_value: 0,
                max_discount_value: 0,
                restaurant_id: "global",
                is_active: true
            });
        } catch (error) {
            console.error('Error creating offer:', error);
        }
    };

    const handleEdit = (offer: any) => {
        setCurrentOffer({
            ...offer,
            restaurant_id: offer.restaurant_id || "global"
        });
        setIsEditDialogOpen(true);
    };

    const handleSaveEdit = async () => {
        if (!currentOffer) return;

        try {
            const updates = {
                code: currentOffer.code,
                description: currentOffer.description,
                discount_type: currentOffer.discount_type,
                discount_value: currentOffer.discount_value,
                min_order_value: currentOffer.min_order_value,
                max_discount_value: currentOffer.max_discount_value,
                restaurant_id: currentOffer.restaurant_id === "global" ? null : currentOffer.restaurant_id,
                is_active: currentOffer.is_active
            };

            await updateOffer.mutateAsync({
                id: currentOffer.id,
                updates
            });
            setIsEditDialogOpen(false);
            setCurrentOffer(null);
        } catch (error) {
            console.error('Error updating offer:', error);
        }
    };

    const handleDelete = (offer: any) => {
        setCurrentOffer(offer);
        setIsDeleteDialogOpen(true);
    };

    const confirmDelete = async () => {
        if (!currentOffer) return;

        try {
            await deleteOffer.mutateAsync(currentOffer.id);
            setIsDeleteDialogOpen(false);
            setCurrentOffer(null);
        } catch (error) {
            console.error('Error deleting offer:', error);
        }
    };

    const getRestaurantName = (id: string | null) => {
        if (!id) return "All Restaurants (Global)";
        const restaurant = restaurants?.find((r: any) => r.id === id);
        return restaurant ? restaurant.name : "Unknown Restaurant";
    };

    if (isLoading) {
        return (
            <AdminLayout>
                <div className="flex items-center justify-center h-64">
                    <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-menucraft-primary"></div>
                </div>
            </AdminLayout>
        );
    }

    return (
        <AdminLayout>
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Offers Management</h1>
                        <p className="text-gray-600 mt-1">
                            Create and manage promotional offers and coupon codes
                        </p>
                    </div>
                    <Button onClick={() => setIsCreateDialogOpen(true)}>
                        <Plus className="w-4 h-4 mr-2" />
                        Create Offer
                    </Button>
                </div>

                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center space-x-4">
                            <div className="relative flex-1">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                                <Input
                                    placeholder="Search offers..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-10"
                                />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center">
                            <Tag className="w-5 h-5 mr-2" />
                            Active Offers
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Code</TableHead>
                                        <TableHead>Discount</TableHead>
                                        <TableHead>Scope</TableHead>
                                        <TableHead>Min. Order</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {filteredOffers.map((offer: any) => (
                                        <TableRow key={offer.id}>
                                            <TableCell>
                                                <div className="font-medium">{offer.code}</div>
                                                <div className="text-sm text-gray-500">{offer.description}</div>
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant="outline">
                                                    {offer.discount_type === 'percentage' ? (
                                                        <span className="flex items-center">{offer.discount_value}% OFF</span>
                                                    ) : (
                                                        <span className="flex items-center">${offer.discount_value} OFF</span>
                                                    )}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                <span className="text-sm">
                                                    {getRestaurantName(offer.restaurant_id)}
                                                </span>
                                            </TableCell>
                                            <TableCell>${offer.min_order_value}</TableCell>
                                            <TableCell>
                                                <Badge variant={offer.is_active ? "default" : "secondary"}>
                                                    {offer.is_active ? "Active" : "Inactive"}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex items-center justify-end space-x-2">
                                                    <Button variant="ghost" size="sm" onClick={() => handleEdit(offer)}>
                                                        <Edit className="w-4 h-4" />
                                                    </Button>
                                                    <Button variant="ghost" size="sm" onClick={() => handleDelete(offer)} className="text-red-600">
                                                        <Trash2 className="w-4 h-4" />
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    </CardContent>
                </Card>

                {/* Create Dialog */}
                <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                    <DialogContent className="max-w-md">
                        <DialogHeader>
                            <DialogTitle>Create New Offer</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Coupon Code</Label>
                                    <Input
                                        value={newOffer.code}
                                        onChange={(e) => setNewOffer({ ...newOffer, code: e.target.value.toUpperCase() })}
                                        placeholder="SUMMER20"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Restaurant</Label>
                                    <Select
                                        value={newOffer.restaurant_id}
                                        onValueChange={(val) => setNewOffer({ ...newOffer, restaurant_id: val })}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select scope" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="global">All Restaurants</SelectItem>
                                            {restaurants?.map((r: any) => (
                                                <SelectItem key={r.id} value={r.id}>{r.name}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label>Description</Label>
                                <Textarea
                                    value={newOffer.description}
                                    onChange={(e) => setNewOffer({ ...newOffer, description: e.target.value })}
                                    placeholder="20% off on all summer orders"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Discount Type</Label>
                                    <Select
                                        value={newOffer.discount_type}
                                        onValueChange={(val) => setNewOffer({ ...newOffer, discount_type: val })}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="percentage">Percentage (%)</SelectItem>
                                            <SelectItem value="fixed">Fixed Amount ($)</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label>Discount Value</Label>
                                    <Input
                                        type="number"
                                        value={newOffer.discount_value}
                                        onChange={(e) => setNewOffer({ ...newOffer, discount_value: parseFloat(e.target.value) })}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Min Order Value</Label>
                                    <Input
                                        type="number"
                                        value={newOffer.min_order_value}
                                        onChange={(e) => setNewOffer({ ...newOffer, min_order_value: parseFloat(e.target.value) })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Max Discount (Optional)</Label>
                                    <Input
                                        type="number"
                                        value={newOffer.max_discount_value || ''}
                                        onChange={(e) => setNewOffer({ ...newOffer, max_discount_value: parseFloat(e.target.value) })}
                                    />
                                </div>
                            </div>

                            <div className="flex items-center space-x-2">
                                <Switch
                                    checked={newOffer.is_active}
                                    onCheckedChange={(c) => setNewOffer({ ...newOffer, is_active: c })}
                                />
                                <Label>Active</Label>
                            </div>
                        </div>
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>Cancel</Button>
                            <Button onClick={handleCreate}>Create Offer</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

                {/* Edit Dialog */}
                <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                    <DialogContent className="max-w-md">
                        <DialogHeader>
                            <DialogTitle>Edit Offer</DialogTitle>
                        </DialogHeader>
                        {currentOffer && (
                            <div className="space-y-4 py-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label>Coupon Code</Label>
                                        <Input
                                            value={currentOffer.code}
                                            onChange={(e) => setCurrentOffer({ ...currentOffer, code: e.target.value.toUpperCase() })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Restaurant</Label>
                                        <Select
                                            value={currentOffer.restaurant_id}
                                            onValueChange={(val) => setCurrentOffer({ ...currentOffer, restaurant_id: val })}
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select scope" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="global">All Restaurants</SelectItem>
                                                {restaurants?.map((r: any) => (
                                                    <SelectItem key={r.id} value={r.id}>{r.name}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label>Description</Label>
                                    <Textarea
                                        value={currentOffer.description || ""}
                                        onChange={(e) => setCurrentOffer({ ...currentOffer, description: e.target.value })}
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label>Discount Type</Label>
                                        <Select
                                            value={currentOffer.discount_type}
                                            onValueChange={(val) => setCurrentOffer({ ...currentOffer, discount_type: val })}
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="percentage">Percentage (%)</SelectItem>
                                                <SelectItem value="fixed">Fixed Amount ($)</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Discount Value</Label>
                                        <Input
                                            type="number"
                                            value={currentOffer.discount_value}
                                            onChange={(e) => setCurrentOffer({ ...currentOffer, discount_value: parseFloat(e.target.value) })}
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label>Min Order Value</Label>
                                        <Input
                                            type="number"
                                            value={currentOffer.min_order_value}
                                            onChange={(e) => setCurrentOffer({ ...currentOffer, min_order_value: parseFloat(e.target.value) })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Max Discount</Label>
                                        <Input
                                            type="number"
                                            value={currentOffer.max_discount_value || 0}
                                            onChange={(e) => setCurrentOffer({ ...currentOffer, max_discount_value: parseFloat(e.target.value) })}
                                        />
                                    </div>
                                </div>

                                <div className="flex items-center space-x-2">
                                    <Switch
                                        checked={currentOffer.is_active}
                                        onCheckedChange={(c) => setCurrentOffer({ ...currentOffer, is_active: c })}
                                    />
                                    <Label>Active</Label>
                                </div>
                            </div>
                        )}
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>Cancel</Button>
                            <Button onClick={handleSaveEdit}>Save Changes</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

                {/* Delete Dialog */}
                <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Delete Offer</DialogTitle>
                            <DialogDescription>
                                Are you sure you want to delete this offer? This cannot be undone.
                            </DialogDescription>
                        </DialogHeader>
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>Cancel</Button>
                            <Button variant="destructive" onClick={confirmDelete}>Delete</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>
        </AdminLayout>
    );
};

export default AdminOffers;
