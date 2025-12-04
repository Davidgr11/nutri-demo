'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { formatDate, formatPrice } from '@/lib/utils';
import { Users, Mail, Phone, ShoppingBag, DollarSign, ChevronDown, ChevronUp, Search, ArrowUpAZ, ArrowDownAZ, RefreshCw } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { LoadingScreen } from '@/components/ui/loading';
import type { Client, Purchase } from '@/types';
import { PlanGuard } from '@/components/dashboard/PlanGuard';

interface ClientWithStats extends Client {
  purchases: Purchase[];
  totalSpent: number;
}

export default function ClientsPage() {
  const [clients, setClients] = useState<ClientWithStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedClient, setExpandedClient] = useState<string | null>(null);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc' | null>(null);

  useEffect(() => {
    loadClients();
  }, []);

  const loadClients = async () => {
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const { data: profile } = await supabase
        .from('user_profiles')
        .select('tenant_id')
        .eq('id', user.id)
        .single();
      if (!profile) return;

      // Cargar clientes
      const { data: clientsData } = await supabase
        .from('clients')
        .select('*')
        .eq('tenant_id', profile.tenant_id)
        .order('created_at', { ascending: false });

      if (!clientsData) return;

      // Cargar compras de todos los clientes
      const { data: purchasesData } = await supabase
        .from('purchases')
        .select('*')
        .eq('tenant_id', profile.tenant_id)
        .order('purchased_at', { ascending: false });

      // Agrupar compras por cliente y calcular totales
      const clientsWithStats = clientsData.map((client) => {
        const clientPurchases = purchasesData?.filter((p) => p.client_id === client.id) || [];
        const totalSpent = clientPurchases.reduce((sum, p) => sum + (p.amount / 100), 0);

        return {
          ...client,
          purchases: clientPurchases,
          totalSpent,
        };
      });

      setClients(clientsWithStats);

      // Calcular ingresos totales
      const total = purchasesData?.reduce((sum, p) => sum + (p.amount / 100), 0) || 0;
      setTotalRevenue(total);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleClientExpanded = (clientId: string) => {
    setExpandedClient(expandedClient === clientId ? null : clientId);
  };

  // Filtrar y ordenar clientes
  const getFilteredAndSortedClients = () => {
    let filtered = clients;

    // Filtrar por búsqueda
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = clients.filter(
        (client) =>
          client.name?.toLowerCase().includes(query) ||
          client.email.toLowerCase().includes(query) ||
          client.phone?.toLowerCase().includes(query)
      );
    }

    // Ordenar alfabéticamente
    if (sortOrder) {
      filtered = [...filtered].sort((a, b) => {
        const nameA = (a.name || a.email).toLowerCase();
        const nameB = (b.name || b.email).toLowerCase();
        return sortOrder === 'asc' ? nameA.localeCompare(nameB) : nameB.localeCompare(nameA);
      });
    }

    return filtered;
  };

  const filteredClients = getFilteredAndSortedClients();

  if (loading) return <LoadingScreen />;

  return (
    <PlanGuard feature="clientes">
      <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-heading font-bold">Clientes</h1>
          <p className="text-gray-600 mt-1">Gestiona tu base de clientes y sus compras</p>
        </div>
        <Button
          onClick={() => {
            setLoading(true);
            loadClients();
          }}
          variant="outline"
          disabled={loading}
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Actualizar
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-purple-100 rounded-lg">
                <Users className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Clientes</p>
                <p className="text-2xl font-bold">{clients.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-green-100 rounded-lg">
                <DollarSign className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Ingresos Totales</p>
                <p className="text-2xl font-bold">{formatPrice(totalRevenue)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-100 rounded-lg">
                <ShoppingBag className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Compras Totales</p>
                <p className="text-2xl font-bold">
                  {clients.reduce((sum, c) => sum + c.purchases.length, 0)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {clients.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Users className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">Aún no tienes clientes registrados</p>
            <p className="text-sm text-gray-400 mt-2">
              Los clientes se registran automáticamente al hacer una compra
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Lista de Clientes</CardTitle>
              <div className="flex items-center gap-3">
                {/* Búsqueda */}
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    type="text"
                    placeholder="Buscar cliente..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 w-64"
                  />
                </div>

                {/* Ordenamiento */}
                <div className="flex gap-2">
                  <Button
                    variant={sortOrder === 'asc' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSortOrder(sortOrder === 'asc' ? null : 'asc')}
                    title="Ordenar A-Z"
                  >
                    <ArrowUpAZ className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={sortOrder === 'desc' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSortOrder(sortOrder === 'desc' ? null : 'desc')}
                    title="Ordenar Z-A"
                  >
                    <ArrowDownAZ className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {filteredClients.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500">No se encontraron clientes</p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredClients.map((client) => (
                <div key={client.id} className="border border-gray-200 rounded-lg overflow-hidden">
                  {/* Client Header */}
                  <div
                    className="flex items-center justify-between p-4 bg-gray-50 cursor-pointer hover:bg-gray-100 transition-colors"
                    onClick={() => toggleClientExpanded(client.id)}
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <p className="font-semibold text-lg">{client.name || client.email}</p>
                        <span className="px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded-full">
                          {client.purchases.length} compra{client.purchases.length !== 1 && 's'}
                        </span>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="text-sm text-gray-600 flex items-center gap-1">
                          <Mail className="h-3 w-3" />
                          {client.email}
                        </span>
                        {client.phone && (
                          <span className="text-sm text-gray-600 flex items-center gap-1">
                            <Phone className="h-3 w-3" />
                            {client.phone}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="text-right">
                        <p className="text-xs text-gray-500">Total Gastado</p>
                        <p className="text-xl font-bold text-accent-primary">
                          {formatPrice(client.totalSpent)}
                        </p>
                      </div>
                      <Button size="icon" variant="ghost">
                        {expandedClient === client.id ? (
                          <ChevronUp className="h-5 w-5" />
                        ) : (
                          <ChevronDown className="h-5 w-5" />
                        )}
                      </Button>
                    </div>
                  </div>

                  {/* Client Purchases (Expanded) */}
                  {expandedClient === client.id && (
                    <div className="p-4 bg-white border-t border-gray-200">
                      <h4 className="text-sm font-semibold text-gray-700 mb-3">
                        Historial de Compras
                      </h4>
                      {client.purchases.length === 0 ? (
                        <p className="text-sm text-gray-500 text-center py-4">
                          Este cliente aún no ha realizado compras
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {client.purchases.map((purchase) => (
                            <div
                              key={purchase.id}
                              className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                            >
                              <div className="flex-1">
                                <p className="font-medium text-sm">{purchase.item_name}</p>
                                <div className="flex items-center gap-3 mt-1">
                                  <span className="text-xs text-gray-500 capitalize">
                                    {purchase.item_type}
                                  </span>
                                  <span className="text-xs text-gray-500">
                                    {formatDate(purchase.purchased_at)}
                                  </span>
                                </div>
                              </div>
                              <div className="text-right">
                                <p className="font-bold text-sm">
                                  {formatPrice(purchase.amount / 100)}
                                </p>
                                <span
                                  className={`text-xs px-2 py-1 rounded-full ${
                                    purchase.status === 'completed'
                                      ? 'bg-green-100 text-green-700'
                                      : 'bg-gray-100 text-gray-700'
                                  }`}
                                >
                                  {purchase.status === 'completed' ? 'Completado' : purchase.status}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
            )}
          </CardContent>
        </Card>
      )}
      </div>
    </PlanGuard>
  );
}
