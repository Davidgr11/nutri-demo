'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { calculateDailyWater } from '@/lib/utils';
import { Droplet } from 'lucide-react';

export function WaterCalculator() {
  const [weight, setWeight] = useState('');
  const [exercise, setExercise] = useState('');
  const [result, setResult] = useState<{ liters: number; glasses: number } | null>(null);

  const handleCalculate = () => {
    const weightKg = parseFloat(weight);
    const exerciseMin = parseInt(exercise) || 0;

    if (isNaN(weightKg) || weightKg <= 0) {
      alert('Por favor ingresa un peso válido');
      return;
    }

    const liters = calculateDailyWater(weightKg, exerciseMin);
    const glasses = Math.round(liters * 4); // 1 vaso = 250ml

    setResult({ liters, glasses });
  };

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="text-xl flex items-center gap-2">
          <Droplet className="h-5 w-5 text-blue-500" />
          Calculadora de Agua
        </CardTitle>
        <p className="text-sm text-gray-600 mt-2">
          Calcula la cantidad de agua que debes beber diariamente para mantenerte hidratado.
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="weight-water">Peso (kg)</Label>
          <Input
            id="weight-water"
            type="number"
            placeholder="70"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="exercise">Ejercicio (minutos/día)</Label>
          <Input
            id="exercise"
            type="number"
            placeholder="30"
            value={exercise}
            onChange={(e) => setExercise(e.target.value)}
          />
          <p className="text-xs text-gray-500">Opcional: deja en 0 si no haces ejercicio</p>
        </div>

        <Button onClick={handleCalculate} className="w-full" rounded="full">
          Calcular Agua
        </Button>

        {result && (
          <div className="mt-6 p-4 bg-blue-50 rounded-xl space-y-3">
            <div className="text-center">
              <p className="text-sm text-gray-600">Debes beber aproximadamente:</p>
              <div className="flex items-center justify-center gap-2 my-2">
                <Droplet className="h-8 w-8 text-blue-500" />
                <p className="text-4xl font-bold text-blue-600">{result.liters}L</p>
              </div>
              <p className="text-lg text-gray-700">ó {result.glasses} vasos de agua al día</p>
            </div>

            <div className="mt-4 p-3 bg-white rounded-lg">
              <p className="text-sm text-gray-600">
                <strong>💡 Tip:</strong> Distribuye tu consumo de agua a lo largo del día. Bebe un vaso
                al despertar y otro antes de cada comida.
              </p>
            </div>

            <div className="mt-4 pt-4 border-t border-gray-200">
              <p className="text-sm text-gray-600 text-center">
                ¿Quieres más consejos de hidratación personalizados?
              </p>
              <Link href="/#contacto">
                <Button variant="outline" className="w-full mt-3" rounded="full" size="sm">
                  Agenda una Consulta
                </Button>
              </Link>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
