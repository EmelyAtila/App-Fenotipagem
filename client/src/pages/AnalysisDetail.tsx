import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, ArrowLeft, Calendar } from "lucide-react";
import { getLoginUrl } from "@/const";
import { Link, useParams } from "wouter";
import { Streamdown } from "streamdown";

export default function AnalysisDetail() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const params = useParams();
  const analysisId = params.id ? parseInt(params.id) : 0;

  const { data: details, isLoading } = trpc.phenotyping.getAnalysis.useQuery(
    { analysisId },
    { enabled: isAuthenticated && analysisId > 0 }
  );

  if (authLoading || isLoading) {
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
            <CardDescription>Faça login para ver os detalhes</CardDescription>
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

  if (!details) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardHeader>
            <CardTitle>Análise não encontrada</CardTitle>
            <CardDescription>Esta análise não existe ou você não tem permissão para visualizá-la</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <Link href="/history">Voltar ao Histórico</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const { analysis, images, results } = details;

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Button asChild variant="outline" size="icon">
            <Link href="/history">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div className="flex-1">
            <h1 className="text-4xl font-bold text-green-900">Detalhes da Análise</h1>
            <div className="flex items-center gap-4 mt-2">
              <Badge
                variant={
                  analysis.status === "completed"
                    ? "default"
                    : analysis.status === "processing"
                    ? "secondary"
                    : "destructive"
                }
              >
                {analysis.status === "completed"
                  ? "Concluída"
                  : analysis.status === "processing"
                  ? "Processando"
                  : "Falhou"}
              </Badge>
              <span className="text-sm text-gray-600 flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                {new Date(analysis.createdAt).toLocaleString("pt-BR")}
              </span>
            </div>
          </div>
        </div>

        {/* Images */}
        {images.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Imagens Processadas</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {images.map((image) => (
                  <div key={image.id} className="space-y-2">
                    <img
                      src={image.s3Url}
                      alt={image.filename}
                      className="w-full h-48 object-cover rounded-lg"
                    />
                    <p className="text-sm text-gray-600 truncate">{image.filename}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Results */}
        {results.map((result, index) => (
          <div key={result.id} className="space-y-4">
            {result.aiReport && (
              <Card>
                <CardHeader>
                  <CardTitle>Análise da IA {results.length > 1 ? `#${index + 1}` : ""}</CardTitle>
                </CardHeader>
                <CardContent className="prose prose-sm max-w-none">
                  <Streamdown>{result.aiReport}</Streamdown>
                </CardContent>
              </Card>
            )}

            {result.features && (
              <Card>
                <CardHeader>
                  <CardTitle>Características Extraídas {results.length > 1 ? `#${index + 1}` : ""}</CardTitle>
                  {result.elementCount && (
                    <CardDescription>Elementos detectados: {result.elementCount}</CardDescription>
                  )}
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
          </div>
        ))}
      </div>
    </div>
  );
}
