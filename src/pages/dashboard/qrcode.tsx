
import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";
import { Download, QrCode, Copy, Share2, Eye, ExternalLink, Printer, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useRestaurants } from "@/hooks/useRestaurants";
import { useAuth } from "@/hooks/useAuth";

const DashboardQRCode = () => {
  const [qrSize, setQrSize] = useState("300");
  const [qrColor, setQrColor] = useState("#000000");
  const [qrBgColor, setQrBgColor] = useState("#FFFFFF");
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [selectedRestaurantId, setSelectedRestaurantId] = useState<string>("");
  const [tableNumber, setTableNumber] = useState("");
  const [generating, setGenerating] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const compositeCanvasRef = useRef<HTMLCanvasElement>(null);
  const { toast } = useToast();
  const { data: restaurants, isLoading } = useRestaurants();
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (restaurants && restaurants.length > 0 && !selectedRestaurantId) {
      setSelectedRestaurantId(restaurants[0].id);
    }
  }, [restaurants, selectedRestaurantId]);

  const selectedRestaurant = restaurants?.find(r => r.id === selectedRestaurantId);

  const restaurantUrl = selectedRestaurant?.slug
    ? `https://menucraft.in/${selectedRestaurant.slug}`
    : "https://menucraft.in/restaurant";

  const menuUrl = selectedRestaurant?.slug
    ? `https://menucraft.in/${selectedRestaurant.slug}/menu${tableNumber ? `?table=${encodeURIComponent(tableNumber)}` : ''}`
    : "https://menucraft.in/restaurant/menu";

  // Generate QR Code using QR Code API
  useEffect(() => {
    if (selectedRestaurant?.slug) {
      generateQRCode();
    }
  }, [selectedRestaurantId, selectedRestaurant?.slug, qrSize, qrColor, qrBgColor, tableNumber]);

  const generateQRCode = async () => {
    try {
      // Using QR Server API (free and reliable)
      const size = parseInt(qrSize);
      const fgColor = qrColor.replace('#', '');
      const bgColor = qrBgColor.replace('#', '');

      const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(menuUrl)}&color=${fgColor}&bgcolor=${bgColor}`;

      // Load image and draw to canvas for better quality
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        if (canvasRef.current) {
          const canvas = canvasRef.current;
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, size, size);
            // Generate the branded composite image
            generateBrandedQRCode(canvas.toDataURL('image/png'));
          }
        }
      };
      img.src = qrUrl;
    } catch (error) {
      console.error('Error generating QR code:', error);
      toast({
        title: "Error",
        description: "Failed to generate QR code",
        variant: "destructive",
      });
    }
  };

  const generateBrandedQRCode = (qrDataUrl: string) => {
    const canvas = compositeCanvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Canvas dimensions for a professional card-like design
    const width = 800;
    const height = 1000;
    canvas.width = width;
    canvas.height = height;

    // Background
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);

    // Add border
    ctx.strokeStyle = '#E5E7EB';
    ctx.lineWidth = 2;
    ctx.strokeRect(10, 10, width - 20, height - 20);

    // MenuCraft Logo Area (top section with gradient)
    const gradient = ctx.createLinearGradient(0, 0, width, 100);
    gradient.addColorStop(0, '#3B82F6');
    gradient.addColorStop(1, '#8B5CF6');
    ctx.fillStyle = gradient;
    ctx.fillRect(20, 20, width - 40, 100);

    // MenuCraft Logo Text
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 42px Inter, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('MenuCraft', width / 2, 75);

    ctx.font = '16px Inter, Arial, sans-serif';
    ctx.fillText('Digital Menu Solution', width / 2, 100);

    // Restaurant Name Section
    ctx.fillStyle = '#1F2937';
    ctx.font = 'bold 36px Inter, Arial, sans-serif';
    ctx.textAlign = 'center';
    const restaurantName = selectedRestaurant?.name || 'Restaurant';
    ctx.fillText(restaurantName, width / 2, 180);

    // Subtitle (Update to show table number if present)
    ctx.fillStyle = '#6B7280';
    ctx.font = '20px Inter, Arial, sans-serif';
    const subtitle = tableNumber ? `Table: ${tableNumber} • Scan to View Our Menu` : 'Scan to View Our Menu';
    ctx.fillText(subtitle, width / 2, 220);

    // Load and draw QR code
    const qrImg = new Image();
    qrImg.onload = () => {
      const parsedQrSize = parseInt(qrSize) || 300;
      const qrX = (width - parsedQrSize) / 2;
      const qrY = 260;

      // QR Code shadow
      ctx.shadowColor = 'rgba(0, 0, 0, 0.1)';
      ctx.shadowBlur = 20;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 4;

      // White background for QR
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(qrX - 20, qrY - 20, parsedQrSize + 40, parsedQrSize + 40);

      // Draw QR code
      ctx.shadowColor = 'transparent';
      ctx.drawImage(qrImg, qrX, qrY, parsedQrSize, parsedQrSize);

      // Info section below QR
      const infoY = qrY + parsedQrSize + 60;

      // URL Box
      ctx.fillStyle = '#F3F4F6';
      ctx.fillRect(60, infoY, width - 120, 60);
      ctx.strokeStyle = '#D1D5DB';
      ctx.lineWidth = 1;
      ctx.strokeRect(60, infoY, width - 120, 60);

      ctx.fillStyle = '#3B82F6';
      ctx.font = 'bold 18px Inter, Arial, sans-serif';
      ctx.textAlign = 'center';
      const displayUrl = `menucraft.in/${selectedRestaurant?.slug || 'restaurant'}${tableNumber ? `?t=${tableNumber}` : ''}`;
      ctx.fillText('🌐 ' + displayUrl, width / 2, infoY + 38);

      // Instructions
      ctx.fillStyle = '#6B7280';
      ctx.font = '16px Inter, Arial, sans-serif';
      ctx.textAlign = 'center';

      const instructions = [
        '📱 Open your camera app',
        '🔍 Point at the QR code',
        '✨ Tap the notification to view menu'
      ];

      let instructionY = infoY + 100;
      instructions.forEach(instruction => {
        ctx.fillText(instruction, width / 2, instructionY);
        instructionY += 30;
      });

      // Footer
      ctx.fillStyle = '#9CA3AF';
      ctx.font = '14px Inter, Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Powered by MenuCraft', width / 2, height - 40);
      ctx.fillText('© ' + new Date().getFullYear() + ' All Rights Reserved', width / 2, height - 20);

      // Set the final image
      setQrDataUrl(canvas.toDataURL('image/png'));
    };
    qrImg.src = qrDataUrl;
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast({
        title: "Copied!",
        description: "URL copied to clipboard",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to copy URL",
        variant: "destructive",
      });
    }
  };

  const downloadQR = () => {
    if (!qrDataUrl) {
      toast({
        title: "Error",
        description: "QR code not generated yet",
        variant: "destructive",
      });
      return;
    }

    const link = document.createElement('a');
    const fileName = selectedRestaurant?.slug
      ? `${selectedRestaurant.slug}${tableNumber ? `-table-${tableNumber}` : ''}-qr-code.png`
      : 'restaurant-qr-code.png';
    link.download = fileName;
    link.href = qrDataUrl;
    link.click();

    toast({
      title: "Download Started",
      description: "QR code is being downloaded",
    });
  };

  const generateMultipleQRs = async () => {
    if (!selectedRestaurant) return;

    const numTablesStr = prompt('How many tables would you like to generate?');
    if (!numTablesStr) return;

    const numTables = parseInt(numTablesStr);

    if (isNaN(numTables) || numTables <= 0 || numTables > 100) {
      toast({
        title: "Invalid Input",
        description: "Please enter a valid number between 1 and 100",
        variant: "destructive",
      });
      return;
    }

    setGenerating(true);

    try {
      const printWindow = window.open('', '_blank');
      if (!printWindow) {
        toast({
          title: "Error",
          description: "Please allow popups to generate multiple QR codes",
          variant: "destructive",
        });
        return;
      }

      let qrItemsHtml = '';
      for (let i = 1; i <= numTables; i++) {
        const tableUrl = `https://menucraft.in/${selectedRestaurant.slug}/menu?table=${i}`;
        const encodedUrl = encodeURIComponent(tableUrl);
        const qrImgUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodedUrl}`;

        qrItemsHtml += `
          <div class="qr-item">
            <h2 class="rest-name">${selectedRestaurant.name}</h2>
            <div class="table-tag">Table ${i}</div>
            <div class="qr-container">
              <img src="${qrImgUrl}" alt="Table ${i}" />
            </div>
            <p class="instructions">Scan to View Menu</p>
            <p class="branding">Powered by MenuCraft</p>
          </div>
        `;
      }

      printWindow.document.write(`
        <html>
          <head>
            <title>QR Codes - ${selectedRestaurant.name}</title>
            <style>
              @page { margin: 10mm; }
              body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; margin: 0; padding: 20px; }
              .qr-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; }
              .qr-item { 
                text-align: center; border: 2px solid #e5e7eb; padding: 30px; border-radius: 12px; 
                page-break-inside: avoid; display: flex; flex-direction: column; align-items: center;
              }
              .rest-name { margin: 0 0 10px 0; font-size: 24px; color: #111827; }
              .table-tag { 
                background: #ef4444; color: white; padding: 4px 16px; border-radius: 9999px;
                font-size: 32px; font-weight: bold; margin-bottom: 20px;
              }
              .qr-container { background: white; padding: 10px; border: 1px solid #d1d5db; border-radius: 8px; margin-bottom: 15px; }
              .qr-container img { width: 250px; height: 250px; display: block; }
              .instructions { margin: 10px 0 5px 0; font-size: 16px; font-weight: 600; color: #374151; }
              .branding { margin: 0; font-size: 12px; color: #9ca3af; }
              @media print { body { padding: 0; } }
            </style>
          </head>
          <body>
            <div class="qr-grid">${qrItemsHtml}</div>
            <script>
              window.onload = () => {
                setTimeout(() => {
                  window.print();
                  // Optional: window.close();
                }, 1000);
              };
            </script>
          </body>
        </html>
      `);
      printWindow.document.close();
    } catch (error) {
      console.error('Error generating multiple QR codes:', error);
      toast({
        title: "Error",
        description: "Failed to generate multiple QR codes",
        variant: "destructive",
      });
    } finally {
      setGenerating(false);
    }
  };

  const printQR = () => {
    if (!qrDataUrl) return;

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Print QR Code - ${selectedRestaurant?.name}</title>
            <style>
              @page {
                margin: 0;
                size: auto;
              }
              body { 
                margin: 0; 
                padding: 0; 
                display: flex; 
                align-items: center; 
                justify-content: center;
                min-height: 100vh;
                font-family: Arial, sans-serif;
                background: white;
              }
              img { 
                max-width: 100%;
                max-height: 100vh;
                width: auto;
                height: auto;
                display: block;
              }
              @media print {
                body { 
                  padding: 0;
                  margin: 0;
                }
                img {
                  page-break-inside: avoid;
                }
              }
            </style>
          </head>
          <body>
            <img src="${qrDataUrl}" alt="MenuCraft QR Code" />
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => printWindow.print(), 500);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <QrCode className="h-12 w-12 mx-auto text-gray-400 animate-pulse mb-2" />
          <p className="text-gray-600">Loading restaurant information...</p>
        </div>
      </div>
    );
  }

  if (!restaurants || restaurants.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="max-w-md w-full">
          <CardHeader>
            <CardTitle>No Restaurant Found</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 mb-4">Please create a restaurant first to generate QR codes.</p>
            <Button onClick={() => navigate("/dashboard/home")} className="w-full">
              Go to Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Hidden canvases for QR generation */}
      <canvas ref={canvasRef} style={{ display: 'none' }} />
      <canvas ref={compositeCanvasRef} style={{ display: 'none' }} />

      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">QR Code Generator</h1>
        <p className="text-gray-600 mt-2">
          Generate QR codes for your restaurant menu and share with customers
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* QR Code Customization */}
        <Card>
          <CardHeader>
            <CardTitle>Customize Your QR Code</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <Label htmlFor="restaurantSelect">Select Restaurant</Label>
              <Select value={selectedRestaurantId} onValueChange={setSelectedRestaurantId}>
                <SelectTrigger id="restaurantSelect" className="mt-1">
                  <SelectValue placeholder="Select a restaurant" />
                </SelectTrigger>
                <SelectContent>
                  {restaurants.map((r) => (
                    <SelectItem key={r.id} value={r.id}>{r.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="tableNumber">Table Number (Optional)</Label>
              <Input
                id="tableNumber"
                placeholder="e.g., 5 or A1"
                value={tableNumber}
                onChange={(e) => setTableNumber(e.target.value)}
                className="mt-1"
              />
              <p className="text-xs text-gray-500 mt-1">
                Leave empty for a general restaurant QR code
              </p>
            </div>

            <div>
              <Label htmlFor="qrDataUrlPreview">QR Code Data:</Label>
              <div className="flex gap-2 mt-1">
                <Input
                  id="qrDataUrlPreview"
                  value={menuUrl}
                  readOnly
                  className="bg-gray-50 text-xs"
                />
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => copyToClipboard(menuUrl)}
                  title="Copy URL"
                >
                  <Copy className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => window.open(menuUrl, '_blank')}
                  title="Open URL"
                >
                  <ExternalLink className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div>
              <Label htmlFor="qrSize">QR Code Size</Label>
              <Select value={qrSize} onValueChange={setQrSize}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="200">Small (200x200px)</SelectItem>
                  <SelectItem value="300">Medium (300x300px)</SelectItem>
                  <SelectItem value="400">Large (400x400px)</SelectItem>
                  <SelectItem value="500">Extra Large (500x500px)</SelectItem>
                  <SelectItem value="800">Print Quality (800x800px)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="qrColor">QR Code Color</Label>
                <div className="flex gap-2 mt-1">
                  <Input
                    id="qrColor"
                    type="color"
                    value={qrColor}
                    onChange={(e) => setQrColor(e.target.value)}
                    className="w-20 h-10 p-1 cursor-pointer"
                  />
                  <Input
                    value={qrColor}
                    onChange={(e) => setQrColor(e.target.value)}
                    placeholder="#000000"
                    className="flex-1"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="qrBgColor">Background Color</Label>
                <div className="flex gap-2 mt-1">
                  <Input
                    id="qrBgColor"
                    type="color"
                    value={qrBgColor}
                    onChange={(e) => setQrBgColor(e.target.value)}
                    className="w-20 h-10 p-1 cursor-pointer"
                  />
                  <Input
                    value={qrBgColor}
                    onChange={(e) => setQrBgColor(e.target.value)}
                    placeholder="#FFFFFF"
                    className="flex-1"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Button onClick={downloadQR} variant="default" className="w-full">
                <Download className="h-4 w-4 mr-2" />
                Download PNG
              </Button>
              <Button onClick={printQR} variant="outline" className="w-full">
                <Printer className="h-4 w-4 mr-2" />
                Print QR
              </Button>
              <Button
                onClick={generateMultipleQRs}
                variant="outline"
                className="w-full col-span-2"
                disabled={generating}
              >
                {generating ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <QrCode className="h-4 w-4 mr-2" />}
                {generating ? "Generating..." : "Generate Multiple Tables"}
              </Button>
              <Button
                variant="outline"
                onClick={() => copyToClipboard(menuUrl)}
                className="col-span-2"
              >
                <Share2 className="h-4 w-4 mr-2" />
                Copy Menu Link
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* QR Code Preview */}
        <Card>
          <CardHeader>
            <CardTitle>Branded QR Code Preview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center space-y-4">
              {/* QR Code Display */}
              <div className="border-2 border-gray-200 rounded-lg bg-white shadow-lg overflow-hidden">
                {qrDataUrl ? (
                  <img
                    src={qrDataUrl}
                    alt="Branded QR Code"
                    className="max-w-full h-auto"
                    style={{ maxWidth: '400px', width: '100%' }}
                  />
                ) : (
                  <div className="text-center p-16">
                    <QrCode className="h-16 w-16 mx-auto text-gray-400 mb-2 animate-pulse" />
                    <p className="text-sm text-gray-600">Generating Branded QR Code...</p>
                  </div>
                )}
              </div>

              <div className="text-center space-y-2 w-full">
                <Badge variant="outline" className="text-xs">
                  Professional Design • Print Ready
                </Badge>
                <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-sm font-semibold text-gray-900 mb-2">
                    ✨ Includes MenuCraft branding
                  </p>
                  <div className="text-xs text-gray-700 space-y-1">
                    <div>📱 QR Code: {qrSize}x{qrSize}px</div>
                    <div>🎨 Professional Layout</div>
                    <div>📄 Ready to Print & Share</div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>


      {/* Usage Instructions */}
      <Card>
        <CardHeader>
          <CardTitle>How to Use Your QR Code</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto">
                <Download className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="font-semibold">1. Download</h3>
              <p className="text-sm text-gray-600">
                Download your QR code in high resolution for printing
              </p>
            </div>
            <div className="text-center space-y-2">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto">
                <Printer className="h-6 w-6 text-purple-600" />
              </div>
              <h3 className="font-semibold">2. Print</h3>
              <p className="text-sm text-gray-600">
                Print directly or save as PDF for professional printing
              </p>
            </div>
            <div className="text-center space-y-2">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto">
                <QrCode className="h-6 w-6 text-green-600" />
              </div>
              <h3 className="font-semibold">3. Display</h3>
              <p className="text-sm text-gray-600">
                Place on tables, walls, menus, or business cards
              </p>
            </div>
            <div className="text-center space-y-2">
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mx-auto">
                <Eye className="h-6 w-6 text-orange-600" />
              </div>
              <h3 className="font-semibold">4. Scan & View</h3>
              <p className="text-sm text-gray-600">
                Customers scan to instantly access your menu
              </p>
            </div>
          </div>

          <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
            <h4 className="font-semibold text-amber-900 mb-2">💡 Pro Tips:</h4>
            <ul className="text-sm text-amber-800 space-y-1 list-disc list-inside">
              <li>Use 400x400px or larger for printing on table tents</li>
              <li>Test the QR code with multiple devices before printing</li>
              <li>Ensure good contrast between QR color and background</li>
              <li>Place QR codes at eye level for easy scanning</li>
              <li>Include a brief instruction like "Scan for Menu"</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      {/* Quick Links */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Button
              variant="outline"
              className="h-auto py-4 justify-start text-left"
              onClick={() => window.open(restaurantUrl, '_blank')}
            >
              <div className="flex items-start gap-3 w-full">
                <ExternalLink className="h-5 w-5 text-blue-600 mt-0.5" />
                <div>
                  <div className="font-semibold">View Restaurant Page</div>
                  <div className="text-xs text-gray-600 break-all">{restaurantUrl}</div>
                </div>
              </div>
            </Button>

            <Button
              variant="outline"
              className="h-auto py-4 justify-start text-left"
              onClick={() => window.open(menuUrl, '_blank')}
            >
              <div className="flex items-start gap-3 w-full">
                <QrCode className="h-5 w-5 text-green-600 mt-0.5" />
                <div>
                  <div className="font-semibold">View Menu Page</div>
                  <div className="text-xs text-gray-600 break-all">{menuUrl}</div>
                </div>
              </div>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default DashboardQRCode;

