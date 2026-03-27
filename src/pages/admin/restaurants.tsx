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
  Search,
  Plus,
  Edit,
  Trash2,
  Eye,
  Store,
  Calendar,
  Users,
  MoreHorizontal,
  EyeOff
} from "lucide-react";
import { useAdminRestaurants, useUpdateRestaurant, useDeleteRestaurant } from "@/hooks/useAdmin";
import AdminLayout from "@/components/admin/AdminLayout";
import { useToast } from "@/hooks/use-toast";

const AdminRestaurants = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [editingRestaurant, setEditingRestaurant] = useState<any>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [restaurantToDelete, setRestaurantToDelete] = useState<any>(null);

  const { data: restaurants, isLoading, error } = useAdminRestaurants();
  const updateRestaurant = useUpdateRestaurant();
  const deleteRestaurant = useDeleteRestaurant();
  const { toast } = useToast();

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const filteredRestaurants = restaurants?.filter((restaurant: any) =>
    restaurant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    restaurant.slug.toLowerCase().includes(searchTerm.toLowerCase()) ||
    restaurant.description?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const handleEdit = (restaurant: any) => {
    setEditingRestaurant({ ...restaurant });
    setIsEditDialogOpen(true);
  };

  const handleSaveEdit = async () => {
    if (!editingRestaurant) return;

    try {
      await updateRestaurant.mutateAsync({
        id: editingRestaurant.id,
        updates: {
          name: editingRestaurant.name,
          description: editingRestaurant.description,
          pos_enabled: editingRestaurant.pos_enabled,
          is_visible: editingRestaurant.is_visible,
        },
      });
      setIsEditDialogOpen(false);
      setEditingRestaurant(null);
    } catch (error) {
      console.error('Error updating restaurant:', error);
    }
  };

  const handleDelete = (restaurant: any) => {
    setRestaurantToDelete(restaurant);
    setIsDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!restaurantToDelete) return;

    try {
      await deleteRestaurant.mutateAsync(restaurantToDelete.id);
      setIsDeleteDialogOpen(false);
      setRestaurantToDelete(null);
    } catch (error) {
      console.error('Error deleting restaurant:', error);
    }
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

  if (error) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <Card className="p-6">
            <p className="text-red-600">Error loading restaurants</p>
          </Card>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Restaurant Management</h1>
            <p className="text-gray-600 mt-1">
              Manage all restaurants on the platform, control their visibility and settings.
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <Badge variant="secondary" className="bg-blue-100 text-blue-800">
              {filteredRestaurants.length} restaurants
            </Badge>
          </div>
        </div>

        {/* Search and Filters */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search restaurants..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Restaurants Table */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Store className="w-5 h-5 mr-2" />
              All Restaurants
            </CardTitle>
            <CardDescription>
              View and manage restaurant information
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Restaurant</TableHead>
                    <TableHead>Slug</TableHead>
                    <TableHead>Visibility</TableHead>
                    <TableHead>POS Enabled</TableHead>
                    <TableHead>Owners</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRestaurants.map((restaurant: any) => (
                    <TableRow key={restaurant.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium text-gray-900">
                            {restaurant.name}
                          </div>
                          {restaurant.description && (
                            <div className="text-sm text-gray-500 mt-1">
                              {restaurant.description}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="font-mono">
                          {restaurant.slug}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center">
                          {restaurant.is_visible !== false ? (
                            <Badge className="bg-green-100 text-green-800 hover:bg-green-200">Visible</Badge>
                          ) : (
                            <Badge variant="secondary" className="bg-gray-100 text-gray-800">Hidden</Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={restaurant.pos_enabled ? "default" : "secondary"}
                          className={restaurant.pos_enabled ? "bg-blue-100 text-blue-800" : ""}
                        >
                          {restaurant.pos_enabled ? "Enabled" : "Disabled"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-1">
                          <Users className="w-4 h-4 text-gray-400" />
                          <span className="text-sm text-gray-600">
                            {restaurant.restaurant_owners?.length || 0} owners
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-1">
                          <Calendar className="w-4 h-4 text-gray-400" />
                          <span className="text-sm text-gray-600">
                            {formatDate(restaurant.created_at)}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEdit(restaurant)}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(restaurant)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {filteredRestaurants.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <Store className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>No restaurants found</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Edit Restaurant Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Restaurant</DialogTitle>
              <DialogDescription>
                Update restaurant information and visibility
              </DialogDescription>
            </DialogHeader>
            {editingRestaurant && (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="name">Restaurant Name</Label>
                  <Input
                    id="name"
                    value={editingRestaurant.name}
                    onChange={(e) => setEditingRestaurant({
                      ...editingRestaurant,
                      name: e.target.value
                    })}
                  />
                </div>
                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={editingRestaurant.description || ""}
                    onChange={(e) => setEditingRestaurant({
                      ...editingRestaurant,
                      description: e.target.value
                    })}
                    rows={3}
                  />
                </div>

                <div className="flex items-center justify-between border p-4 rounded-md">
                  <div className="space-y-0.5">
                    <Label htmlFor="is-visible" className="text-base">List on Platform</Label>
                    <p className="text-sm text-muted-foreground">
                      Enable to make this restaurant visible to customers
                    </p>
                  </div>
                  <Switch
                    id="is-visible"
                    checked={editingRestaurant.is_visible !== false}
                    onCheckedChange={(checked) => setEditingRestaurant({
                      ...editingRestaurant,
                      is_visible: checked
                    })}
                  />
                </div>

                <div className="flex items-center justify-between border p-4 rounded-md">
                  <div className="space-y-0.5">
                    <Label htmlFor="pos-enabled" className="text-base">POS Features</Label>
                    <p className="text-sm text-muted-foreground">
                      Enable Point of Sale features for this restaurant
                    </p>
                  </div>
                  <Switch
                    id="pos-enabled"
                    checked={editingRestaurant.pos_enabled}
                    onCheckedChange={(checked) => setEditingRestaurant({
                      ...editingRestaurant,
                      pos_enabled: checked
                    })}
                  />
                </div>
              </div>
            )}
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setIsEditDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button
                onClick={handleSaveEdit}
                disabled={updateRestaurant.isPending}
              >
                {updateRestaurant.isPending ? "Saving..." : "Save Changes"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete Restaurant</DialogTitle>
              <DialogDescription>
                Are you sure you want to delete "{restaurantToDelete?.name}"? This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setIsDeleteDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={confirmDelete}
                disabled={deleteRestaurant.isPending}
              >
                {deleteRestaurant.isPending ? "Deleting..." : "Delete"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
};

export default AdminRestaurants;
