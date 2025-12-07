import { useState, useCallback } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Loader2, Upload, FileImage, CheckCircle2, XCircle } from "lucide-react";
import { Streamdown } from "streamdown";
import { getLoginUrl } from "@/const";

export default function ProcessImage() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedFeatures, setSelectedFeatures] = useState({
    morphological: true,
    color: true,
    texture: true,
    health: true,
    elementCount: true,
  });

  const processMutation = trpc.phenotyping.processImage.useMutation();

  const handleFileSelect = useCallback((file: File) => {
    setSelectedFile(file);
    setResult(null);
    setError(null);

    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      const file = e.dataTransfer.files[0];
      if (file && file.type.startsWith("image/")) {
        handleFileSelect(file);
      }
    },
    [handleFileSelect]
  );

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        handleFileSelect(file);
      }
    },
    [handleFileSelect]
  );

  const handleProcess = async () => {
    if (!selectedFile) return;

    setProcessing(true);
    setError(null);

    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = (reader.result as string).split(",")[1];

        const response = await processMutation.mutateAsync({
          filename: selectedFile.name,
          fileData: base64,
          generateReport: true,
          features: selectedFeatures,
        });

        setResult(response);
      };
      reader.readAsDataURL(selectedFile);
    } catch (err: any) {
      setError(err.message || "Erro ao processar imagem");
    } finally {
      setProcessing(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardHeader>
            <CardTitle>Autenticação Necessária</CardTitle>
            <CardDescription>Faça login para processar imagens</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <a href={getLoginUrl()}>Fazer Login</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold text-green-900">Fenotipagem de Plantas</h1>
          <p className="text-lg text-green-700">Análise automatizada com Visão Computacional e IA</p>
        </div>

        {/* Upload Section */}
        {!result && (
          <Card>
            <CardHeader>
              <CardTitle>Upload de Imagem</CardTitle>
              <CardDescription>Arraste uma imagem ou clique para selecionar</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div
                onDrop={handleDrop}
                onDragOver={(e) => e.preventDefault()}
                className="border-2 border-dashed border-green-300 rounded-lg p-8 text-center hover:border-green-500 transition-colors cursor-pointer"
                onClick={() => document.getElementById("file-input")?.click()}
              >
                {preview ? (
                  <div className="space-y-4">
                    <img src={preview} alt="Preview" className="max-h-64 mx-auto rounded-lg" />
                    <p className="text-sm text-gray-600">{selectedFile?.name}</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <Upload className="w-16 h-16 mx-auto text-green-500" />
                    <div>
                      <p className="text-lg font-medium">Arraste uma imagem aqui</p>
                      <p className="text-sm text-gray-500">ou clique para selecionar</p>
                    </div>
                  </div>
                )}
                <input
                  id="file-input"
                  type="file"
                  accept="image/*"
                  onChange={handleFileInput}
                  className="hidden"
                />
              </div>

              {selectedFile && (
                <div className="space-y-3 p-4 bg-gray-50 rounded-lg">
                  <h3 className="font-semibold text-sm">Selecione as características a extrair:</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="morphological"
                        checked={selectedFeatures.morphological}
                        onCheckedChange={(checked) =>
                          setSelectedFeatures({ ...selectedFeatures, morphological: checked as boolean })
                        }
                      />
                      <Label htmlFor="morphological" className="text-sm cursor-pointer">
                        Características Morfológicas
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="color"
                        checked={selectedFeatures.color}
                        onCheckedChange={(checked) =>
                          setSelectedFeatures({ ...selectedFeatures, color: checked as boolean })
                        }
                      />
                      <Label htmlFor="color" className="text-sm cursor-pointer">
                        Análise de Cor
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="texture"
                        checked={selectedFeatures.texture}
                        onCheckedChange={(checked) =>
                          setSelectedFeatures({ ...selectedFeatures, texture: checked as boolean })
                        }
                      />
                      <Label htmlFor="texture" className="text-sm cursor-pointer">
                        Análise de Textura
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="health"
                        checked={selectedFeatures.health}
                        onCheckedChange={(checked) =>
                          setSelectedFeatures({ ...selectedFeatures, health: checked as boolean })
                        }
                      />
                      <Label htmlFor="health" className="text-sm cursor-pointer">
                        Análise de Saúde
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="elementCount"
                        checked={selectedFeatures.elementCount}
                        onCheckedChange={(checked) =>
                          setSelectedFeatures({ ...selectedFeatures, elementCount: checked as boolean })
                        }
                      />
                      <Label htmlFor="elementCount" className="text-sm cursor-pointer">
                        Contagem de Elementos
                      </Label>
                    </div>
                  </div>
                </div>
              )}

              {error && (
                <Alert variant="destructive">
                  <XCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <Button
                onClick={handleProcess}
                disabled={!selectedFile || processing}
                className="w-full"
                size="lg"
              >
                {processing ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processando...
                  </>
                ) : (
                  <>
                    <FileImage className="mr-2 h-4 w-4" />
                    Processar Imagem
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Results Section */}
        {result && (
          <div className="space-y-6">
            <Alert>
              <CheckCircle2 className="h-4 w-4" />
              <AlertDescription>Processamento concluído com sucesso!</AlertDescription>
            </Alert>

            {/* AI Report */}
            {result.aiReport && (
              <Card>
                <CardHeader>
                  <CardTitle>Análise da IA</CardTitle>
                </CardHeader>
                <CardContent className="prose prose-sm max-w-none">
                  <Streamdown>{result.aiReport}</Streamdown>
                </CardContent>
              </Card>
            )}

            {/* Features Table */}
            {result.features && (
              <Card>
                <CardHeader>
                  <CardTitle>Características Extraídas</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left p-2">Característica</th>
                          <th className="text-right p-2">Valor</th>
                        </tr>
                      </thead>
                      <tbody>
                        {Object.entries(result.features).map(([key, value]) => (
                          <tr key={key} className="border-b">
                            <td className="p-2 font-medium">{key.replace(/_/g, " ")}</td>
                            <td className="p-2 text-right">
                              {typeof value === "number" ? value.toFixed(4) : String(value)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            )}

            <Button
              onClick={() => {
                setResult(null);
                setSelectedFile(null);
                setPreview(null);
              }}
              variant="outline"
              className="w-full"
            >
              Processar Nova Imagem
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
