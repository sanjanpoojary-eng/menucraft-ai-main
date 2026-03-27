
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
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger
} from "@/components/ui/tabs";
import {
    Search,
    Plus,
    Edit,
    Trash2,
    Image as ImageIcon,
    Megaphone
} from "lucide-react";
import {
    useAdminBanners,
    useCreateBanner,
    useUpdateBanner,
    useDeleteBanner,
    useAdminAdvertisements,
    useCreateAdvertisement,
    useUpdateAdvertisement,
    useDeleteAdvertisement
} from "@/hooks/useAdmin";
import AdminLayout from "@/components/admin/AdminLayout";

const AdminContent = () => {
    const [activeTab, setActiveTab] = useState("banners");

    return (
        <AdminLayout>
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Content Management</h1>
                        <p className="text-gray-600 mt-1">
                            Manage visible content like banners and advertisements
                        </p>
                    </div>
                </div>

                <Tabs defaultValue="banners" value={activeTab} onValueChange={setActiveTab}>
                    <TabsList className="grid w-full grid-cols-2 max-w-[400px]">
                        <TabsTrigger value="banners">App Banners</TabsTrigger>
                        <TabsTrigger value="advertisements">Advertisements</TabsTrigger>
                    </TabsList>

                    <TabsContent value="banners" className="mt-6">
                        <BannersManager />
                    </TabsContent>

                    <TabsContent value="advertisements" className="mt-6">
                        <AdvertisementsManager />
                    </TabsContent>
                </Tabs>
            </div>
        </AdminLayout>
    );
};

const BannersManager = () => {
    const [searchTerm, setSearchTerm] = useState("");
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);
    const [currentItem, setCurrentItem] = useState<any>(null);

    const [newItem, setNewItem] = useState({
        title: "",
        image_url: "",
        link_url: "",
        position: 0,
        is_active: true
    });

    const { data: banners, isLoading } = useAdminBanners();
    const createBanner = useCreateBanner();
    const updateBanner = useUpdateBanner();
    const deleteBanner = useDeleteBanner();

    const filteredBanners = banners?.filter((banner: any) =>
        banner.title.toLowerCase().includes(searchTerm.toLowerCase())
    ) || [];

    const handleCreate = async () => {
        try {
            await createBanner.mutateAsync(newItem);
            setIsCreateOpen(false);
            setNewItem({ title: "", image_url: "", link_url: "", position: 0, is_active: true });
        } catch (error) {
            console.error(error);
        }
    };

    const handleEdit = (item: any) => {
        setCurrentItem(item);
        setIsEditOpen(true);
    };

    const handleSaveEdit = async () => {
        if (!currentItem) return;
        try {
            await updateBanner.mutateAsync({
                id: currentItem.id,
                updates: {
                    title: currentItem.title,
                    image_url: currentItem.image_url,
                    link_url: currentItem.link_url,
                    position: currentItem.position,
                    is_active: currentItem.is_active
                }
            });
            setIsEditOpen(false);
            setCurrentItem(null);
        } catch (error) {
            console.error(error);
        }
    };

    const handleDelete = (item: any) => {
        setCurrentItem(item);
        setIsDeleteOpen(true);
    };

    const confirmDelete = async () => {
        if (!currentItem) return;
        try {
            await deleteBanner.mutateAsync(currentItem.id);
            setIsDeleteOpen(false);
            setCurrentItem(null);
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <Input
                        placeholder="Search banners..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10"
                    />
                </div>
                <Button onClick={() => setIsCreateOpen(true)}>
                    <Plus className="w-4 h-4 mr-2" /> Add Banner
                </Button>
            </div>

            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Image</TableHead>
                                <TableHead>Title</TableHead>
                                <TableHead>Link</TableHead>
                                <TableHead>Position</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredBanners.map((banner: any) => (
                                <TableRow key={banner.id}>
                                    <TableCell>
                                        {banner.image_url && (
                                            <img src={banner.image_url} alt={banner.title} className="h-10 w-20 object-cover rounded" />
                                        )}
                                    </TableCell>
                                    <TableCell className="font-medium">{banner.title}</TableCell>
                                    <TableCell className="text-sm text-gray-500 max-w-[200px] truncate">{banner.link_url}</TableCell>
                                    <TableCell>{banner.position}</TableCell>
                                    <TableCell>
                                        <Badge variant={banner.is_active ? "default" : "secondary"}>
                                            {banner.is_active ? "Active" : "Inactive"}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex justify-end space-x-2">
                                            <Button variant="ghost" size="sm" onClick={() => handleEdit(banner)}>
                                                <Edit className="w-4 h-4" />
                                            </Button>
                                            <Button variant="ghost" size="sm" onClick={() => handleDelete(banner)} className="text-red-600">
                                                <Trash2 className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {filteredBanners.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                                        No banners found
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {/* Create Dialog */}
            <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Add New Banner</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>Title</Label>
                            <Input
                                value={newItem.title}
                                onChange={(e) => setNewItem({ ...newItem, title: e.target.value })}
                                placeholder="Summer Sale Banner"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Image URL</Label>
                            <Input
                                value={newItem.image_url}
                                onChange={(e) => setNewItem({ ...newItem, image_url: e.target.value })}
                                placeholder="https://..."
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Link URL (Optional)</Label>
                            <Input
                                value={newItem.link_url}
                                onChange={(e) => setNewItem({ ...newItem, link_url: e.target.value })}
                                placeholder="/offers/summer"
                            />
                        </div>
                        <div className="flex items-center space-x-4">
                            <div className="space-y-2 flex-1">
                                <Label>Position Order</Label>
                                <Input
                                    type="number"
                                    value={newItem.position}
                                    onChange={(e) => setNewItem({ ...newItem, position: parseInt(e.target.value) })}
                                />
                            </div>
                            <div className="flex items-center space-x-2 pt-8">
                                <Switch
                                    checked={newItem.is_active}
                                    onCheckedChange={(c) => setNewItem({ ...newItem, is_active: c })}
                                />
                                <Label>Active</Label>
                            </div>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
                        <Button onClick={handleCreate}>Create Banner</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Edit Dialog */}
            <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Edit Banner</DialogTitle>
                    </DialogHeader>
                    {currentItem && (
                        <div className="space-y-4 py-4">
                            <div className="space-y-2">
                                <Label>Title</Label>
                                <Input
                                    value={currentItem.title}
                                    onChange={(e) => setCurrentItem({ ...currentItem, title: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Image URL</Label>
                                <Input
                                    value={currentItem.image_url}
                                    onChange={(e) => setCurrentItem({ ...currentItem, image_url: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Link URL</Label>
                                <Input
                                    value={currentItem.link_url || ""}
                                    onChange={(e) => setCurrentItem({ ...currentItem, link_url: e.target.value })}
                                />
                            </div>
                            <div className="flex items-center space-x-4">
                                <div className="space-y-2 flex-1">
                                    <Label>Position Order</Label>
                                    <Input
                                        type="number"
                                        value={currentItem.position || 0}
                                        onChange={(e) => setCurrentItem({ ...currentItem, position: parseInt(e.target.value) })}
                                    />
                                </div>
                                <div className="flex items-center space-x-2 pt-8">
                                    <Switch
                                        checked={currentItem.is_active}
                                        onCheckedChange={(c) => setCurrentItem({ ...currentItem, is_active: c })}
                                    />
                                    <Label>Active</Label>
                                </div>
                            </div>
                        </div>
                    )}
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsEditOpen(false)}>Cancel</Button>
                        <Button onClick={handleSaveEdit}>Save Changes</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete Dialog */}
            <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Delete Banner</DialogTitle>
                        <DialogDescription>
                            Are you sure? This action cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsDeleteOpen(false)}>Cancel</Button>
                        <Button variant="destructive" onClick={confirmDelete}>Delete</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

const AdvertisementsManager = () => {
    const [searchTerm, setSearchTerm] = useState("");
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);
    const [currentItem, setCurrentItem] = useState<any>(null);

    const [newItem, setNewItem] = useState({
        title: "",
        image_url: "",
        target_url: "",
        position: 0,
        is_active: true
    });

    const { data: ads, isLoading } = useAdminAdvertisements();
    const createAd = useCreateAdvertisement();
    const updateAd = useUpdateAdvertisement();
    const deleteAd = useDeleteAdvertisement();

    const filteredAds = ads?.filter((ad: any) =>
        ad.title.toLowerCase().includes(searchTerm.toLowerCase())
    ) || [];

    const handleCreate = async () => {
        try {
            await createAd.mutateAsync(newItem);
            setIsCreateOpen(false);
            setNewItem({ title: "", image_url: "", target_url: "", position: 0, is_active: true });
        } catch (error) {
            console.error(error);
        }
    };

    const handleEdit = (item: any) => {
        setCurrentItem(item);
        setIsEditOpen(true);
    };

    const handleSaveEdit = async () => {
        if (!currentItem) return;
        try {
            await updateAd.mutateAsync({
                id: currentItem.id,
                updates: {
                    title: currentItem.title,
                    image_url: currentItem.image_url,
                    target_url: currentItem.target_url,
                    position: currentItem.position,
                    is_active: currentItem.is_active
                }
            });
            setIsEditOpen(false);
            setCurrentItem(null);
        } catch (error) {
            console.error(error);
        }
    };

    const handleDelete = (item: any) => {
        setCurrentItem(item);
        setIsDeleteOpen(true);
    };

    const confirmDelete = async () => {
        if (!currentItem) return;
        try {
            await deleteAd.mutateAsync(currentItem.id);
            setIsDeleteOpen(false);
            setCurrentItem(null);
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <Input
                        placeholder="Search advertisements..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10"
                    />
                </div>
                <Button onClick={() => setIsCreateOpen(true)}>
                    <Plus className="w-4 h-4 mr-2" /> Add Advertisement
                </Button>
            </div>

            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Image</TableHead>
                                <TableHead>Title</TableHead>
                                <TableHead>Target Link</TableHead>
                                <TableHead>Position</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredAds.map((ad: any) => (
                                <TableRow key={ad.id}>
                                    <TableCell>
                                        {ad.image_url && (
                                            <img src={ad.image_url} alt={ad.title} className="h-10 w-20 object-cover rounded" />
                                        )}
                                    </TableCell>
                                    <TableCell className="font-medium">{ad.title}</TableCell>
                                    <TableCell className="text-sm text-gray-500 max-w-[200px] truncate">{ad.target_url}</TableCell>
                                    <TableCell>{ad.position}</TableCell>
                                    <TableCell>
                                        <Badge variant={ad.is_active ? "default" : "secondary"}>
                                            {ad.is_active ? "Active" : "Inactive"}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex justify-end space-x-2">
                                            <Button variant="ghost" size="sm" onClick={() => handleEdit(ad)}>
                                                <Edit className="w-4 h-4" />
                                            </Button>
                                            <Button variant="ghost" size="sm" onClick={() => handleDelete(ad)} className="text-red-600">
                                                <Trash2 className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {filteredAds.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                                        No advertisements found
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {/* Create Dialog */}
            <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Add New Advertisement</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>Title</Label>
                            <Input
                                value={newItem.title}
                                onChange={(e) => setNewItem({ ...newItem, title: e.target.value })}
                                placeholder="Partner Ad"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Image URL</Label>
                            <Input
                                value={newItem.image_url}
                                onChange={(e) => setNewItem({ ...newItem, image_url: e.target.value })}
                                placeholder="https://..."
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Target URL</Label>
                            <Input
                                value={newItem.target_url}
                                onChange={(e) => setNewItem({ ...newItem, target_url: e.target.value })}
                                placeholder="https://partner.com"
                            />
                        </div>
                        <div className="flex items-center space-x-4">
                            <div className="space-y-2 flex-1">
                                <Label>Position Order</Label>
                                <Input
                                    type="number"
                                    value={newItem.position}
                                    onChange={(e) => setNewItem({ ...newItem, position: parseInt(e.target.value) })}
                                />
                            </div>
                            <div className="flex items-center space-x-2 pt-8">
                                <Switch
                                    checked={newItem.is_active}
                                    onCheckedChange={(c) => setNewItem({ ...newItem, is_active: c })}
                                />
                                <Label>Active</Label>
                            </div>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
                        <Button onClick={handleCreate}>Create Ad</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Edit Dialog */}
            <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Edit Advertisement</DialogTitle>
                    </DialogHeader>
                    {currentItem && (
                        <div className="space-y-4 py-4">
                            <div className="space-y-2">
                                <Label>Title</Label>
                                <Input
                                    value={currentItem.title}
                                    onChange={(e) => setCurrentItem({ ...currentItem, title: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Image URL</Label>
                                <Input
                                    value={currentItem.image_url}
                                    onChange={(e) => setCurrentItem({ ...currentItem, image_url: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Target URL</Label>
                                <Input
                                    value={currentItem.target_url || ""}
                                    onChange={(e) => setCurrentItem({ ...currentItem, target_url: e.target.value })}
                                />
                            </div>
                            <div className="flex items-center space-x-4">
                                <div className="space-y-2 flex-1">
                                    <Label>Position Order</Label>
                                    <Input
                                        type="number"
                                        value={currentItem.position || 0}
                                        onChange={(e) => setCurrentItem({ ...currentItem, position: parseInt(e.target.value) })}
                                    />
                                </div>
                                <div className="flex items-center space-x-2 pt-8">
                                    <Switch
                                        checked={currentItem.is_active}
                                        onCheckedChange={(c) => setCurrentItem({ ...currentItem, is_active: c })}
                                    />
                                    <Label>Active</Label>
                                </div>
                            </div>
                        </div>
                    )}
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsEditOpen(false)}>Cancel</Button>
                        <Button onClick={handleSaveEdit}>Save Changes</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete Dialog */}
            <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Delete Advertisement</DialogTitle>
                        <DialogDescription>
                            Are you sure? This action cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsDeleteOpen(false)}>Cancel</Button>
                        <Button variant="destructive" onClick={confirmDelete}>Delete</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default AdminContent;
