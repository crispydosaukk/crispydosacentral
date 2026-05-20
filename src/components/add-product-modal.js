import React, { useState, useEffect } from "react";
import {
  Modal, Box, TextField, Button, CircularProgress, Grid, MenuItem,
  FormControlLabel, Switch, Typography, Divider, ListItemIcon, 
  ListItemText, Chip, FormControl, InputLabel, Select
} from "@mui/material";
import { v4 as uuidv4 } from 'uuid';
import { collection, getDocs, addDoc, query, where } from "firebase/firestore";
import { db } from "../firebase-config";
import Collections from "../collections";

// ✅ FIXED: Import relevant icons for different product types
import InventoryIcon from '@mui/icons-material/Inventory2';          // For Product
import CategoryIcon from '@mui/icons-material/Category';              // For Ingredient  
import BuildCircleIcon from '@mui/icons-material/BuildCircle';        // For Derived Product
import RestaurantIcon from '@mui/icons-material/Restaurant';          // Alternative for Ingredient
import FactoryIcon from '@mui/icons-material/Factory';                // Alternative for Derived

const AddProductModal = ({ open, onClose, editingProduct = null }) => {
  // ✅ FIXED: Initialize form data with proper boolean values
  const [formData, setFormData] = useState({
    title: "",
    brand: "",
    actualPrice: "",
    sellingPrice: "",
    vendor: "",
    quantity: "",
    categoryId: "",
    units: "",
    itemType: "product", // Default to product
    hasVAT: false,       // ✅ Proper boolean initialization
    showInMobile: true,  // ✅ Proper boolean initialization
    lowStockThreshold: 5,
    orderingThreshold: 0,
    ingredients: []
  });

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [errors, setErrors] = useState({});

  // ✅ FIXED: Product type options with relevant icons
  const productTypeOptions = [
    { 
      value: 'product', 
      label: 'Product', 
      icon: <InventoryIcon fontSize="small" />,
      description: 'Finished goods ready for sale'
    },
    { 
      value: 'ingredient', 
      label: 'Ingredient', 
      icon: <RestaurantIcon fontSize="small" />,
      description: 'Raw materials for cooking'
    },
    { 
      value: 'derived', 
      label: 'Derived Product', 
      icon: <BuildCircleIcon fontSize="small" />,
      description: 'Made from other ingredients'
    }
  ];

  const modalStyle = {
    position: 'fixed',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: '90%',
    maxWidth: '700px',
    maxHeight: '90vh',
    bgcolor: 'background.paper',
    boxShadow: 24,
    p: 4,
    overflowY: 'auto',
    borderRadius: '12px',
  };

  // ✅ FIXED: Properly initialize form data when editing
  useEffect(() => {
    if (editingProduct && open) {
      setFormData({
        title: editingProduct.title || "",
        brand: editingProduct.brand || "",
        actualPrice: editingProduct.actualPrice || "",
        sellingPrice: editingProduct.sellingPrice || "",
        vendor: editingProduct.vendor || "",
        quantity: editingProduct.availableQuantity || "",
        categoryId: editingProduct.categoryId || "",
        units: editingProduct.units || "",
        itemType: editingProduct.itemType || "product",
        // ✅ FIXED: Proper boolean conversion for toggles
        hasVAT: Boolean(editingProduct.hasVAT),
        showInMobile: Boolean(editingProduct.showInMobile !== false), // Default to true if undefined
        lowStockThreshold: editingProduct.lowStockThreshold || 5,
        orderingThreshold: editingProduct.orderingThreshold || 0,
        ingredients: editingProduct.ingredients || []
      });
    } else if (open && !editingProduct) {
      // Reset form for new product
      setFormData({
        title: "",
        brand: "",
        actualPrice: "",
        sellingPrice: "",
        vendor: "",
        quantity: "",
        categoryId: "",
        units: "",
        itemType: "product",
        hasVAT: false,
        showInMobile: true,
        lowStockThreshold: 5,
        orderingThreshold: 0,
        ingredients: []
      });
    }
  }, [editingProduct, open]);

  // Fetch categories when modal opens
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const querySnapshot = await getDocs(
          collection(db, Collections.INVENTORY_CATEGORY)
        );
        const categoriesList = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setCategories(categoriesList);
      } catch (error) {
        console.error("Error fetching categories:", error);
      }
    };

    if (open) {
      fetchCategories();
    }
  }, [open]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));

    // Clear field-specific errors
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  // ✅ FIXED: Proper toggle handlers
  const handleToggleChange = (fieldName) => (event) => {
    setFormData(prev => ({
      ...prev,
      [fieldName]: event.target.checked
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setError("");

    // Validate form
    const newErrors = {};
    if (!formData.title) newErrors.title = "Title is required";
    if (!formData.brand) newErrors.brand = "Brand is required";
    if (!formData.actualPrice) newErrors.actualPrice = "Actual price is required";
    if (!formData.sellingPrice) newErrors.sellingPrice = "Selling price is required";
    if (!formData.vendor) newErrors.vendor = "Vendor is required";
    if (!formData.quantity) newErrors.quantity = "Quantity is required";
    if (!formData.categoryId) newErrors.categoryId = "Category is required";
    if (!formData.units) newErrors.units = "Units is required";

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) return;

    setLoading(true);

    try {
      if (!editingProduct) {
        // Check if the product already exists (only for new products)
        const productQuery = query(
          collection(db, Collections.INVENTORY_ITEMS),
          where("title", "==", formData.title),
          where("brand", "==", formData.brand),
          where("vendor", "==", formData.vendor)
        );

        const productSnapshot = await getDocs(productQuery);

        if (!productSnapshot.empty) {
          setError("Product with the same title, brand, and vendor already exists");
          setLoading(false);
          return;
        }
      }

      // Generate a unique ID for new products or use existing ID
      const productId = editingProduct?.id || uuidv4();

      // ✅ FIXED: Prepare product data with proper types
      const productData = {
        id: productId,
        title: formData.title,
        brand: formData.brand,
        actualPrice: Number(formData.actualPrice),
        sellingPrice: Number(formData.sellingPrice),
        vendor: formData.vendor,
        availableQuantity: Number(formData.quantity),
        soldQuantity: editingProduct?.soldQuantity || 0,
        categoryId: formData.categoryId,
        units: formData.units,
        itemType: formData.itemType,
        // ✅ FIXED: Ensure boolean values are properly saved
        hasVAT: Boolean(formData.hasVAT),
        showInMobile: Boolean(formData.showInMobile),
        lowStockThreshold: Number(formData.lowStockThreshold),
        orderingThreshold: Number(formData.orderingThreshold),
        ingredients: formData.ingredients,
        updatedAt: new Date().toISOString(),
        ...(editingProduct ? {} : { createdAt: new Date().toISOString() })
      };

      if (editingProduct) {
        // Update existing product
        const productRef = doc(db, Collections.INVENTORY_ITEMS, editingProduct.firestoreId);
        await updateDoc(productRef, productData);
      } else {
        // Add new product
        await addDoc(collection(db, Collections.INVENTORY_ITEMS), productData);
      }

      // Reset form and close modal
      setFormData({
        title: "",
        brand: "",
        actualPrice: "",
        sellingPrice: "",
        vendor: "",
        quantity: "",
        categoryId: "",
        units: "",
        itemType: "product",
        hasVAT: false,
        showInMobile: true,
        lowStockThreshold: 5,
        orderingThreshold: 0,
        ingredients: []
      });
      setError("");
      onClose();

    } catch (err) {
      console.error("Error saving product: ", err);
      setError("Failed to save product");
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <Modal open={open} onClose={onClose}>
      <Box sx={modalStyle}>
        <Typography variant="h5" sx={{ mb: 3, fontWeight: 'bold', color: 'primary.main' }}>
          {editingProduct ? '✏️ Edit Product' : '➕ Add New Product'}
        </Typography>

        {error && (
          <Typography color="error" sx={{ mb: 2, p: 2, bgcolor: 'error.light', borderRadius: 1 }}>
            {error}
          </Typography>
        )}

        <form onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            {/* Basic Information */}
            <Grid item xs={12}>
              <Divider>
                <Chip label="📝 Basic Information" />
              </Divider>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Product Title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                error={!!errors.title}
                helperText={errors.title}
                required
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Brand"
                name="brand"
                value={formData.brand}
                onChange={handleChange}
                error={!!errors.brand}
                helperText={errors.brand}
                required
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Vendor"
                name="vendor"
                value={formData.vendor}
                onChange={handleChange}
                error={!!errors.vendor}
                helperText={errors.vendor}
                required
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth error={!!errors.categoryId} required>
                <InputLabel>Category</InputLabel>
                <Select
                  name="categoryId"
                  value={formData.categoryId}
                  onChange={handleChange}
                  label="Category"
                >
                  {categories.map((category) => (
                    <MenuItem key={category.id} value={category.id}>
                      {category.category}
                    </MenuItem>
                  ))}
                </Select>
                {errors.categoryId && (
                  <Typography variant="caption" color="error">
                    {errors.categoryId}
                  </Typography>
                )}
              </FormControl>
            </Grid>

            {/* ✅ FIXED: Product Type with Relevant Icons */}
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Product Type</InputLabel>
                <Select
                  name="itemType"
                  value={formData.itemType}
                  onChange={handleChange}
                  label="Product Type"
                >
                  {productTypeOptions.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        {option.icon}
                      </ListItemIcon>
                      <ListItemText 
                        primary={option.label}
                        secondary={option.description}
                      />
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Units"
                name="units"
                value={formData.units}
                onChange={handleChange}
                error={!!errors.units}
                helperText={errors.units}
                placeholder="e.g., kg, pieces, litres"
                required
              />
            </Grid>

            {/* Pricing & Inventory */}
            <Grid item xs={12}>
              <Divider>
                <Chip label="💰 Pricing & Inventory" />
              </Divider>
            </Grid>

            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Actual Price (£)"
                name="actualPrice"
                type="number"
                value={formData.actualPrice}
                onChange={handleChange}
                error={!!errors.actualPrice}
                helperText={errors.actualPrice}
                inputProps={{ min: 0, step: 0.01 }}
                required
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Selling Price (£)"
                name="sellingPrice"
                type="number"
                value={formData.sellingPrice}
                onChange={handleChange}
                error={!!errors.sellingPrice}
                helperText={errors.sellingPrice}
                inputProps={{ min: 0, step: 0.01 }}
                required
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Stock Quantity"
                name="quantity"
                type="number"
                value={formData.quantity}
                onChange={handleChange}
                error={!!errors.quantity}
                helperText={errors.quantity}
                inputProps={{ min: 0 }}
                required
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Low Stock Alert Threshold"
                name="lowStockThreshold"
                type="number"
                value={formData.lowStockThreshold}
                onChange={handleChange}
                inputProps={{ min: 0 }}
                helperText="Alert when stock falls below this number"
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Monthly Order Threshold"
                name="orderingThreshold"
                type="number"
                value={formData.orderingThreshold}
                onChange={handleChange}
                inputProps={{ min: 0 }}
                helperText="Expected monthly usage"
              />
            </Grid>

            {/* ✅ FIXED: Settings with Proper Toggle Controls */}
            <Grid item xs={12}>
              <Divider>
                <Chip label="⚙️ Settings" />
              </Divider>
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControlLabel
                control={
                  <Switch
                    checked={Boolean(formData.hasVAT)}
                    onChange={handleToggleChange('hasVAT')}
                    color="primary"
                  />
                }
                label={
                  <Box>
                    <Typography variant="body1" fontWeight="medium">
                      📊 Apply 20% VAT
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Add VAT to the selling price
                    </Typography>
                  </Box>
                }
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControlLabel
                control={
                  <Switch
                    checked={Boolean(formData.showInMobile)}
                    onChange={handleToggleChange('showInMobile')}
                    color="primary"
                  />
                }
                label={
                  <Box>
                    <Typography variant="body1" fontWeight="medium">
                      📱 Show in Mobile App
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Display in mobile ordering app
                    </Typography>
                  </Box>
                }
              />
            </Grid>

            {/* Action Buttons */}
            <Grid item xs={12}>
              <Divider sx={{ mb: 2 }} />
              <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                <Button 
                  onClick={onClose} 
                  variant="outlined"
                  disabled={loading}
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  variant="contained"
                  disabled={loading}
                  startIcon={loading ? <CircularProgress size={20} /> : null}
                >
                  {loading 
                    ? (editingProduct ? "Updating..." : "Adding...") 
                    : (editingProduct ? "Update Product" : "Add Product")
                  }
                </Button>
              </Box>
            </Grid>
          </Grid>
        </form>
      </Box>
    </Modal>
  );
};

export default AddProductModal;
