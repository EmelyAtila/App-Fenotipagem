import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, FileImage, Calendar, TrendingUp } from "lucide-react";
import { getLoginUrl } from "@/const";
import { Link } from "wouter";

export default function History() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const { data: analyses, isLoading } = trpc.phenotyping.getHistory.useQuery(
    { limit: 20, offset: 0 },
    { enabled: isAuthenticated }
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
            <CardDescription>Faça login para ver seu histórico</CardDescription>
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
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-green-900">Histórico de Análises</h1>
            <p className="text-lg text-green-700 mt-2">Visualize suas análises anteriores</p>
          </div>
          <Button asChild>
            <Link href="/">
              <FileImage className="mr-2 h-4 w-4" />
              Nova Análise
            </Link>
          </Button>
        </div>

        {!analyses || analyses.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <TrendingUp className="w-16 h-16 mx-auto text-gray-400 mb-4" />
              <h3 className="text-lg font-semibold mb-2">Nenhuma análise encontrada</h3>
              <p className="text-gray-600 mb-4">Comece processando sua primeira imagem</p>
              <Button asChild>
                <Link href="/">Processar Imagem</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {analyses.map((analysis) => (
              <Card key={analysis.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">
                      {analysis.type === "individual" ? "Análise Individual" : "Análise em Lote"}
                    </CardTitle>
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
                  </div>
                  <CardDescription className="flex items-center gap-2 mt-2">
                    <Calendar className="w-4 h-4" />
                    {new Date(analysis.createdAt).toLocaleString("pt-BR")}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button asChild variant="outline" className="w-full">
                    <Link href={`/analysis/${analysis.id}`}>Ver Detalhes</Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
