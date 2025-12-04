'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { calculateBMI, getBMICategory } from '@/lib/utils';

export function BMICalculator() {
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [result, setResult] = useState<{ bmi: number; category: string } | null>(null);

  const handleCalculate = () => {
    const weightKg = parseFloat(weight);
    const heightCm = parseFloat(height);

    if (isNaN(weightKg) || isNaN(heightCm) || weightKg <= 0 || heightCm <= 0) {
      alert('Por favor ingresa valores válidos');
      return;
    }

    const bmi = calculateBMI(weightKg, heightCm);
    const category = getBMICategory(bmi);

    setResult({ bmi, category });
  };

  const getCategoryColor = (category: string) => {
    if (category === 'Peso normal') return 'text-green-600';
    if (category === 'Bajo peso') return 'text-blue-600';
    return 'text-orange-600';
  };

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="text-xl">Calculadora de IMC</CardTitle>
        <p className="text-sm text-gray-600 mt-2">
          Evalúa si tu peso está dentro del rango saludable según tu estatura.
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="weight">Peso (kg)</Label>
          <Input
            id="weight"
            type="number"
            placeholder="70"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="height">Altura (cm)</Label>
          <Input
            id="height"
            type="number"
            placeholder="170"
            value={height}
            onChange={(e) => setHeight(e.target.value)}
          />
        </div>

        <Button onClick={handleCalculate} className="w-full" rounded="full">
          Calcular IMC
        </Button>

        {result && (
          <div className="mt-6 p-4 bg-accent-primary/10 rounded-xl space-y-2">
            <div className="text-center">
              <p className="text-sm text-gray-600">Tu IMC es:</p>
              <p className="text-4xl font-bold text-accent-primary">{result.bmi}</p>
              <p className={`text-lg font-medium ${getCategoryColor(result.category)}`}>
                {result.category}
              </p>
            </div>

            <div className="mt-4 pt-4 border-t border-gray-200">
              <p className="text-sm text-gray-600 text-center">
                ¿Quieres un plan personalizado para alcanzar tu peso ideal?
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
