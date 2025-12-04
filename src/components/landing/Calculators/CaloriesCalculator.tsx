'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { calculateDailyCalories } from '@/lib/utils';

export function CaloriesCalculator() {
  const [gender, setGender] = useState<'male' | 'female'>('female');
  const [age, setAge] = useState('');
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [activityLevel, setActivityLevel] = useState<
    'sedentary' | 'light' | 'moderate' | 'active' | 'very_active'
  >('moderate');
  const [result, setResult] = useState<number | null>(null);

  const handleCalculate = () => {
    const ageNum = parseInt(age);
    const weightKg = parseFloat(weight);
    const heightCm = parseFloat(height);

    if (
      isNaN(ageNum) ||
      isNaN(weightKg) ||
      isNaN(heightCm) ||
      ageNum <= 0 ||
      weightKg <= 0 ||
      heightCm <= 0
    ) {
      alert('Por favor ingresa valores válidos');
      return;
    }

    const calories = calculateDailyCalories(gender, weightKg, heightCm, ageNum, activityLevel);
    setResult(calories);
  };

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="text-xl">Calculadora de Calorías</CardTitle>
        <p className="text-sm text-gray-600 mt-2">
          Descubre cuántas calorías necesitas diariamente según tu nivel de actividad.
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Button
            type="button"
            variant={gender === 'female' ? 'default' : 'outline'}
            onClick={() => setGender('female')}
            className="flex-1"
            rounded="full"
          >
            Mujer
          </Button>
          <Button
            type="button"
            variant={gender === 'male' ? 'default' : 'outline'}
            onClick={() => setGender('male')}
            className="flex-1"
            rounded="full"
          >
            Hombre
          </Button>
        </div>

        <div className="space-y-2">
          <Label htmlFor="age">Edad (años)</Label>
          <Input id="age" type="number" placeholder="25" value={age} onChange={(e) => setAge(e.target.value)} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="weight-cal">Peso (kg)</Label>
          <Input
            id="weight-cal"
            type="number"
            placeholder="70"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="height-cal">Altura (cm)</Label>
          <Input
            id="height-cal"
            type="number"
            placeholder="170"
            value={height}
            onChange={(e) => setHeight(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="activity">Nivel de Actividad</Label>
          <select
            id="activity"
            value={activityLevel}
            onChange={(e) =>
              setActivityLevel(e.target.value as 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active')
            }
            className="flex h-11 w-full rounded-xl border-2 border-gray-200 bg-white px-4 py-2 text-sm focus:border-accent-primary focus:outline-none"
          >
            <option value="sedentary">Sedentario (poco o nada de ejercicio)</option>
            <option value="light">Ligero (ejercicio 1-3 días/semana)</option>
            <option value="moderate">Moderado (ejercicio 3-5 días/semana)</option>
            <option value="active">Activo (ejercicio 6-7 días/semana)</option>
            <option value="very_active">Muy activo (ejercicio intenso diario)</option>
          </select>
        </div>

        <Button onClick={handleCalculate} className="w-full" rounded="full">
          Calcular Calorías
        </Button>

        {result && (
          <div className="mt-6 p-4 bg-accent-primary/10 rounded-xl space-y-3">
            <div className="text-center">
              <p className="text-sm text-gray-600">Necesitas aproximadamente:</p>
              <p className="text-4xl font-bold text-accent-primary">{result}</p>
              <p className="text-sm text-gray-600">calorías diarias</p>
            </div>

            <div className="grid grid-cols-2 gap-2 text-sm">
              <div className="p-2 bg-white rounded-lg">
                <p className="text-gray-600 text-xs">Bajar de peso:</p>
                <p className="font-bold text-accent-primary">{result - 500} cal</p>
              </div>
              <div className="p-2 bg-white rounded-lg">
                <p className="text-gray-600 text-xs">Subir de peso:</p>
                <p className="font-bold text-accent-primary">{result + 500} cal</p>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-gray-200">
              <p className="text-sm text-gray-600 text-center">
                ¿Necesitas un plan nutricional personalizado?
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
