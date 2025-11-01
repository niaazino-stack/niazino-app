import { useParams, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useEffect } from "react";
import { Upload, X, ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useTranslation } from "@/hooks/useTranslation";
import { useToast } from "@/hooks/use-toast";
import { insertListingSchema, type Category } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { z } from "zod";

const formSchema = insertListingSchema.extend({
  categoryId: z.string().min(1, "Please select a category"),
  city: z.string().min(1, "City is required"),
  country: z.string().min(1, "Country is required"),
  state: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

export default function ListingForm() {
  const { id } = useParams();
  const [_, navigate] = useLocation();
  const { t } = useTranslation();
  const { toast } = useToast();
  const [uploadedImages, setUploadedImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);

  const isEditing = !!id;

  const { data: categories } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const { data: existingListing, isLoading: isLoadingListing } = useQuery({
    queryKey: ["/api/listings", id],
    enabled: isEditing,
  });

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
      price: "",
      currency: "USD",
      isNegotiable: false,
      categoryId: "",
      slug: "",
      status: "draft",
      city: "",
      country: "",
      state: "",
    },
  });

  useEffect(() => {
    if (existingListing) {
      form.reset({
        title: existingListing.title,
        description: existingListing.description,
        price: existingListing.price,
        currency: existingListing.currency,
        isNegotiable: existingListing.isNegotiable,
        categoryId: existingListing.categoryId,
        slug: existingListing.slug,
        status: existingListing.status,
        city: existingListing.location?.city || "",
        country: existingListing.location?.country || "",
        state: existingListing.location?.state || "",
      });
    }
  }, [existingListing, form]);

  const saveMutation = useMutation({
    mutationFn: async (data: FormData & { publish?: boolean }) => {
      const { city, country, state, ...rest } = data;
      
      const payload = {
        ...rest,
        location: { city, country, state },
        status: data.publish ? "pending_review" : "draft",
      };

      if (isEditing) {
        return apiRequest("PUT", `/api/listings/${id}`, payload);
      } else {
        return apiRequest("POST", "/api/listings", payload);
      }
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/listings"] });
      toast({
        title: "Success",
        description: isEditing ? "Listing updated successfully" : "Listing created successfully",
      });
      navigate(`/listings/${data.id}`);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to save listing",
        variant: "destructive",
      });
    },
  });

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const remainingSlots = 8 - uploadedImages.length;
    
    if (files.length > remainingSlots) {
      toast({
        title: "Too many images",
        description: `You can only upload ${remainingSlots} more image(s)`,
        variant: "destructive",
      });
      return;
    }

    const newImages = [...uploadedImages, ...files];
    setUploadedImages(newImages);

    // Create previews
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreviews((prev) => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index: number) => {
    setUploadedImages((prev) => prev.filter((_, i) => i !== index));
    setImagePreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const onSubmit = (data: FormData, publish: boolean = false) => {
    // Generate slug from title
    const slug = data.title.toLowerCase().replace(/\s+/g, "-").replace(/[^\w-]+/g, "");
    saveMutation.mutate({ ...data, slug, publish });
  };

  if (isEditing && isLoadingListing) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20 md:pb-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8">
        {/* Header */}
        <div className="mb-6 md:mb-8">
          <Button
            variant="ghost"
            onClick={() => navigate(-1)}
            className="mb-4"
            data-testid="button-back"
          >
            <ChevronLeft className="mr-2 h-4 w-4" />
            {t("back")}
          </Button>
          <h1 className="text-3xl md:text-4xl font-bold">
            {isEditing ? t("editListing") : t("createListing")}
          </h1>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit((data) => onSubmit(data, false))} className="space-y-6">
            {/* Title */}
            <Card className="p-6">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("title")} *</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g. iPhone 13 Pro Max - 256GB"
                        {...field}
                        data-testid="input-title"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </Card>

            {/* Category */}
            <Card className="p-6">
              <FormField
                control={form.control}
                name="categoryId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("category")} *</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-category">
                          <SelectValue placeholder={t("selectCategory")} />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {categories?.map((category) => (
                          <SelectItem key={category.id} value={category.id}>
                            {category.name.en}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </Card>

            {/* Images */}
            <Card className="p-6">
              <div className="space-y-4">
                <h3 className="font-semibold">{t("uploadImages")}</h3>
                <p className="text-sm text-muted-foreground">{t("maxImages")}</p>

                {/* Preview Grid */}
                {imagePreviews.length > 0 && (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {imagePreviews.map((preview, index) => (
                      <div key={index} className="relative aspect-square rounded-lg overflow-hidden group">
                        <img src={preview} alt={`Upload ${index + 1}`} className="w-full h-full object-cover" />
                        <Button
                          variant="destructive"
                          size="icon"
                          className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => removeImage(index)}
                          type="button"
                          data-testid={`button-remove-image-${index}`}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Upload Area */}
                {uploadedImages.length < 8 && (
                  <label
                    className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer bg-muted/50 hover:bg-muted transition-colors"
                    data-testid="label-upload-images"
                  >
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                      <Upload className="w-8 h-8 mb-2 text-muted-foreground" />
                      <p className="text-sm text-muted-foreground">{t("dragDropImages")}</p>
                    </div>
                    <input
                      type="file"
                      className="hidden"
                      multiple
                      accept="image/*"
                      onChange={handleImageUpload}
                      data-testid="input-images"
                    />
                  </label>
                )}
              </div>
            </Card>

            {/* Price */}
            <Card className="p-6 space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="price"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("price")} *</FormLabel>
                      <FormControl>
                        <Input
                          type="text"
                          placeholder="0.00"
                          {...field}
                          data-testid="input-price"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="currency"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Currency *</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-currency">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="USD">USD ($)</SelectItem>
                          <SelectItem value="IRR">IRR (﷼)</SelectItem>
                          <SelectItem value="EUR">EUR (€)</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="isNegotiable"
                render={({ field }) => (
                  <FormItem className="flex items-center space-x-3 space-y-0">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        data-testid="checkbox-negotiable"
                      />
                    </FormControl>
                    <FormLabel className="font-normal cursor-pointer">
                      {t("negotiable")}
                    </FormLabel>
                  </FormItem>
                )}
              />
            </Card>

            {/* Description */}
            <Card className="p-6">
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("description")} *</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Describe your item in detail..."
                        className="min-h-[200px]"
                        {...field}
                        data-testid="textarea-description"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </Card>

            {/* Location */}
            <Card className="p-6 space-y-4">
              <h3 className="font-semibold">{t("location")}</h3>
              <div className="grid md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="city"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("city")} *</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. New York" {...field} data-testid="input-city" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="state"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("state")}</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. NY" {...field} data-testid="input-state" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="country"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("country")} *</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. USA" {...field} data-testid="input-country" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </Card>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                type="submit"
                variant="outline"
                size="lg"
                className="flex-1"
                disabled={saveMutation.isPending}
                data-testid="button-save-draft"
              >
                {t("saveDraft")}
              </Button>
              <Button
                type="button"
                size="lg"
                className="flex-1"
                disabled={saveMutation.isPending}
                onClick={form.handleSubmit((data) => onSubmit(data, true))}
                data-testid="button-publish"
              >
                {saveMutation.isPending ? t("loading") : t("publish")}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}
