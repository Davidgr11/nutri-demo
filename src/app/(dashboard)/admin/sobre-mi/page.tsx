'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LoadingScreen } from '@/components/ui/loading';
import { Save, Plus, Trash2, Upload, X, ChevronDown, ChevronUp } from 'lucide-react';
import { toast } from 'sonner';
import type { UserProfile, Education, Certification, SocialLinks } from '@/types';
import { SPECIALTIES_OPTIONS, TREATMENTS_OPTIONS, TARGET_AUDIENCE_OPTIONS } from '@/lib/constants/profile-options';

// Sección colapsable component
interface CollapsibleSectionProps {
  title: string;
  isOpen: boolean;
  onToggle: () => void;
  onSave: () => Promise<void>;
  saving: boolean;
  children: React.ReactNode;
}

function CollapsibleSection({ title, isOpen, onToggle, onSave, saving, children }: CollapsibleSectionProps) {
  return (
    <Card>
      <CardHeader className="cursor-pointer" onClick={onToggle}>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">{title}</CardTitle>
          {isOpen ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
        </div>
      </CardHeader>
      {isOpen && (
        <CardContent className="space-y-4">
          {children}
          <div className="pt-4 border-t">
            <Button onClick={onSave} disabled={saving} rounded="full">
              <Save className="h-4 w-4 mr-2" />
              {saving ? 'Guardando...' : 'Guardar Sección'}
            </Button>
          </div>
        </CardContent>
      )}
    </Card>
  );
}

export default function AboutPage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploadingImage, setUploadingImage] = useState(false);

  // Estados para secciones colapsables
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    personal: true,
    about: false,
    education: false,
    specialties: false,
    treatments: false,
    certifications: false,
    targetAudience: false,
    socialLinks: false,
    office: false,
    stats: false,
  });

  // Estados para loading de cada sección
  const [sectionSaving, setSectionSaving] = useState<Record<string, boolean>>({});

  // Estados para arrays dinámicos
  const [education, setEducation] = useState<Education[]>([]);
  const [certifications, setCertifications] = useState<Certification[]>([]);
  const [specialties, setSpecialties] = useState<string[]>([]);
  const [treatments, setTreatments] = useState<string[]>([]);
  const [targetAudience, setTargetAudience] = useState<string[]>([]);
  const [socialLinks, setSocialLinks] = useState<SocialLinks>({});

  // Estados para custom options
  const [customSpecialty, setCustomSpecialty] = useState('');
  const [customTreatment, setCustomTreatment] = useState('');

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) return;

      const { data } = await supabase.from('user_profiles').select('*').eq('id', user.id).single();

      setProfile(data);

      // Cargar arrays
      if (data?.education) {
        setEducation(Array.isArray(data.education) ? data.education : []);
      }
      if (data?.certifications) {
        setCertifications(Array.isArray(data.certifications) ? data.certifications : []);
      }
      if (data?.specialties) {
        setSpecialties(data.specialties || []);
      }
      if (data?.treatments) {
        setTreatments(data.treatments || []);
      }
      if (data?.target_audience) {
        setTargetAudience(data.target_audience || []);
      }
      if (data?.social_links) {
        setSocialLinks(data.social_links as SocialLinks || {});
      }
    } catch (error) {
      console.error('Error loading profile:', error);
      toast.error('Error al cargar perfil');
    } finally {
      setLoading(false);
    }
  };

  const toggleSection = (section: string) => {
    setOpenSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !profile) return;

    setUploadingImage(true);
    try {
      const supabase = createClient();

      const fileExt = file.name.split('.').pop();
      const fileName = `${profile.id}-${Date.now()}.${fileExt}`;
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('profile-images')
        .upload(fileName, file, { upsert: true });

      if (uploadError) throw uploadError;

      const {
        data: { publicUrl },
      } = supabase.storage.from('profile-images').getPublicUrl(fileName);

      const { error: updateError } = await supabase
        .from('user_profiles')
        .update({ profile_image_url: publicUrl })
        .eq('id', profile.id);

      if (updateError) throw updateError;

      setProfile({ ...profile, profile_image_url: publicUrl });
      toast.success('Imagen actualizada correctamente');
    } catch (error) {
      console.error('Error uploading image:', error);
      toast.error('Error al subir imagen');
    } finally {
      setUploadingImage(false);
    }
  };

  const saveSection = async (sectionName: string, data: Partial<UserProfile>) => {
    if (!profile) return;

    setSectionSaving((prev) => ({ ...prev, [sectionName]: true }));
    try {
      const supabase = createClient();
      const { error } = await supabase.from('user_profiles').update(data).eq('id', profile.id);

      if (error) throw error;

      toast.success('Sección guardada correctamente');
    } catch (error) {
      console.error('Error saving section:', error);
      toast.error('Error al guardar sección');
    } finally {
      setSectionSaving((prev) => ({ ...prev, [sectionName]: false }));
    }
  };

  // Save handlers for each section
  const savePersonalInfo = () =>
    saveSection('personal', {
      full_name: profile!.full_name,
      phone: profile!.phone,
      whatsapp_number: profile!.whatsapp_number,
      professional_license: profile!.professional_license,
    });

  const saveAboutMe = () =>
    saveSection('about', {
      quote: profile!.quote,
      bio: profile!.bio,
    });

  const saveEducation = () =>
    saveSection('education', {
      education: education,
    });

  const saveSpecialties = () =>
    saveSection('specialties', {
      specialties: specialties,
    });

  const saveTreatments = () =>
    saveSection('treatments', {
      treatments: treatments,
    });

  const saveCertifications = () =>
    saveSection('certifications', {
      certifications: certifications,
    });

  const saveTargetAudience = () =>
    saveSection('targetAudience', {
      target_audience: targetAudience,
    });

  const saveSocialLinks = () =>
    saveSection('socialLinks', {
      social_links: socialLinks as any,
    });

  const saveOffice = () =>
    saveSection('office', {
      office_address: profile!.office_address,
      office_maps_url: profile!.office_maps_url,
    });

  const saveStats = () =>
    saveSection('stats', {
      stat_1_label: profile!.stat_1_label,
      stat_1_value: profile!.stat_1_value,
      stat_2_label: profile!.stat_2_label,
      stat_2_value: profile!.stat_2_value,
      stat_3_label: profile!.stat_3_label,
      stat_3_value: profile!.stat_3_value,
    });

  // Education handlers
  const addEducation = () => {
    setEducation([...education, { degree: '', school: '', year: new Date().getFullYear() }]);
  };

  const updateEducation = (index: number, field: keyof Education, value: string | number) => {
    const newEducation = [...education];
    newEducation[index] = { ...newEducation[index], [field]: value };
    setEducation(newEducation);
  };

  const removeEducation = (index: number) => {
    setEducation(education.filter((_, i) => i !== index));
  };

  // Certification handlers
  const addCertification = () => {
    setCertifications([
      ...certifications,
      { name: '', institution: '', year: new Date().getFullYear() },
    ]);
  };

  const updateCertification = (index: number, field: keyof Certification, value: string | number) => {
    const newCertifications = [...certifications];
    newCertifications[index] = { ...newCertifications[index], [field]: value };
    setCertifications(newCertifications);
  };

  const removeCertification = (index: number) => {
    setCertifications(certifications.filter((_, i) => i !== index));
  };

  // Specialty handlers
  const toggleSpecialty = (specialty: string) => {
    if (specialties.includes(specialty)) {
      setSpecialties(specialties.filter((s) => s !== specialty));
    } else {
      setSpecialties([...specialties, specialty]);
    }
  };

  const addCustomSpecialty = () => {
    if (customSpecialty.trim() && !specialties.includes(customSpecialty.trim())) {
      setSpecialties([...specialties, customSpecialty.trim()]);
      setCustomSpecialty('');
    }
  };

  const removeSpecialty = (specialty: string) => {
    setSpecialties(specialties.filter((s) => s !== specialty));
  };

  // Treatment handlers
  const toggleTreatment = (treatment: string) => {
    if (treatments.includes(treatment)) {
      setTreatments(treatments.filter((t) => t !== treatment));
    } else {
      setTreatments([...treatments, treatment]);
    }
  };

  const addCustomTreatment = () => {
    if (customTreatment.trim() && !treatments.includes(customTreatment.trim())) {
      setTreatments([...treatments, customTreatment.trim()]);
      setCustomTreatment('');
    }
  };

  const removeTreatment = (treatment: string) => {
    setTreatments(treatments.filter((t) => t !== treatment));
  };

  // Target audience handlers
  const toggleTargetAudience = (audience: string) => {
    if (targetAudience.includes(audience)) {
      setTargetAudience(targetAudience.filter((a) => a !== audience));
    } else {
      setTargetAudience([...targetAudience, audience]);
    }
  };

  if (loading) {
    return <LoadingScreen message="Cargando perfil..." />;
  }

  if (!profile) {
    return <div>Error al cargar perfil</div>;
  }

  return (
    <div className="space-y-8 max-w-4xl pb-12">
      <div>
        <h1 className="text-3xl font-heading font-bold text-gray-900">Mi Perfil</h1>
        <p className="text-gray-600 mt-1">Completa tu información profesional</p>
      </div>

      {/* Imagen de Perfil */}
      <Card>
        <CardHeader>
          <CardTitle>Imagen de Perfil</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-6">
            <div className="w-32 h-32 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center">
              {profile.profile_image_url ? (
                <img
                  src={profile.profile_image_url}
                  alt="Perfil"
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-4xl text-gray-400">{profile.full_name?.[0] || '?'}</span>
              )}
            </div>
            <div>
              <Label htmlFor="profile-image" className="cursor-pointer">
                <div className="flex items-center gap-2 px-4 py-2 bg-accent-primary text-white rounded-full hover:bg-accent-primary/90 transition-colors">
                  <Upload className="h-4 w-4" />
                  {uploadingImage ? 'Subiendo...' : 'Subir Imagen'}
                </div>
              </Label>
              <Input
                id="profile-image"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageUpload}
                className="hidden"
                disabled={uploadingImage}
              />
              <p className="text-xs text-gray-500 mt-2">JPG, PNG o WEBP. Max 5MB</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Información Personal */}
      <CollapsibleSection
        title="Información Personal"
        isOpen={openSections.personal}
        onToggle={() => toggleSection('personal')}
        onSave={savePersonalInfo}
        saving={sectionSaving.personal || false}
      >
        <div className="space-y-2">
          <Label htmlFor="full_name">Nombre Completo *</Label>
          <Input
            id="full_name"
            value={profile.full_name || ''}
            onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
            placeholder="Lic. María González"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" value={profile.email} disabled className="bg-gray-100" />
          <p className="text-xs text-gray-500">El email no se puede cambiar</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="phone">Teléfono</Label>
            <Input
              id="phone"
              type="tel"
              value={profile.phone || ''}
              onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
              placeholder="5512345678"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="whatsapp">WhatsApp</Label>
            <Input
              id="whatsapp"
              type="tel"
              value={profile.whatsapp_number || ''}
              onChange={(e) => setProfile({ ...profile, whatsapp_number: e.target.value })}
              placeholder="5212345678"
            />
            <p className="text-xs text-gray-500">Incluye código de país (52 para México)</p>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="professional_license">Cédula Profesional</Label>
          <Input
            id="professional_license"
            value={profile.professional_license || ''}
            onChange={(e) => setProfile({ ...profile, professional_license: e.target.value })}
            placeholder="1234567"
          />
        </div>
      </CollapsibleSection>

      {/* Acerca de Mí */}
      <CollapsibleSection
        title="Acerca de Mí"
        isOpen={openSections.about}
        onToggle={() => toggleSection('about')}
        onSave={saveAboutMe}
        saving={sectionSaving.about || false}
      >
        <div className="space-y-2">
          <Label htmlFor="quote">Frase/Quote (aparece en Hero)</Label>
          <Textarea
            id="quote"
            rows={2}
            value={profile.quote || ''}
            onChange={(e) => setProfile({ ...profile, quote: e.target.value })}
            placeholder="Transformemos juntos tu vida hacia una alimentación saludable"
          />
          <p className="text-xs text-gray-500">
            Una frase corta e inspiradora que aparecerá debajo de tu nombre en la página principal
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="bio">Biografía (aparece en Sobre Mí)</Label>
          <Textarea
            id="bio"
            rows={6}
            value={profile.bio || ''}
            onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
            placeholder="Cuéntale a tus clientes sobre ti, tu experiencia y tu enfoque profesional..."
          />
          <p className="text-xs text-gray-500">
            Un texto más completo sobre tu trayectoria que aparecerá en la sección "Sobre Mí"
          </p>
        </div>
      </CollapsibleSection>

      {/* Educación */}
      <CollapsibleSection
        title="Educación"
        isOpen={openSections.education}
        onToggle={() => toggleSection('education')}
        onSave={saveEducation}
        saving={sectionSaving.education || false}
      >
        <div className="flex justify-between items-center mb-4">
          <p className="text-sm text-gray-600">Agrega tu formación académica</p>
          <Button onClick={addEducation} size="sm" variant="outline" rounded="full">
            <Plus className="h-4 w-4 mr-2" />
            Agregar
          </Button>
        </div>

        {education.length === 0 && (
          <p className="text-gray-500 text-sm">
            No has agregado educación. Haz clic en "Agregar" para empezar.
          </p>
        )}
        {education.map((edu, index) => (
          <div key={index} className="p-4 border border-gray-200 rounded-lg space-y-4">
            <div className="flex justify-between items-start">
              <h4 className="font-medium text-gray-900">Educación {index + 1}</h4>
              <Button
                onClick={() => removeEducation(index)}
                size="sm"
                variant="ghost"
                className="text-red-600 hover:text-red-700 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Licenciatura/Grado</Label>
                <Input
                  value={edu.degree}
                  onChange={(e) => updateEducation(index, 'degree', e.target.value)}
                  placeholder="Licenciatura en Nutrición"
                />
              </div>
              <div className="space-y-2">
                <Label>Escuela/Universidad</Label>
                <Input
                  value={edu.school}
                  onChange={(e) => updateEducation(index, 'school', e.target.value)}
                  placeholder="Universidad Nacional Autónoma de México"
                />
              </div>
              <div className="space-y-2">
                <Label>Año de Graduación</Label>
                <Input
                  type="number"
                  value={edu.year}
                  onChange={(e) => updateEducation(index, 'year', parseInt(e.target.value))}
                  placeholder="2020"
                  min="1950"
                  max={new Date().getFullYear()}
                />
              </div>
            </div>
          </div>
        ))}
      </CollapsibleSection>

      {/* Especialidades */}
      <CollapsibleSection
        title="Especialidades"
        isOpen={openSections.specialties}
        onToggle={() => toggleSection('specialties')}
        onSave={saveSpecialties}
        saving={sectionSaving.specialties || false}
      >
        <div className="space-y-2">
          <Label>Selecciona tus especialidades</Label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {SPECIALTIES_OPTIONS.map((specialty) => (
              <label
                key={specialty}
                className="flex items-center space-x-2 p-2 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50"
              >
                <input
                  type="checkbox"
                  checked={specialties.includes(specialty)}
                  onChange={() => toggleSpecialty(specialty)}
                  className="rounded border-gray-300 text-accent-primary focus:ring-accent-primary"
                />
                <span className="text-sm">{specialty}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <Label>Agregar especialidad personalizada</Label>
          <div className="flex gap-2">
            <Input
              value={customSpecialty}
              onChange={(e) => setCustomSpecialty(e.target.value)}
              placeholder="Escribe una especialidad"
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addCustomSpecialty())}
            />
            <Button onClick={addCustomSpecialty} variant="outline">
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {specialties.length > 0 && (
          <div className="space-y-2">
            <Label>Especialidades seleccionadas</Label>
            <div className="flex flex-wrap gap-2">
              {specialties.map((specialty) => (
                <div
                  key={specialty}
                  className="flex items-center gap-2 px-3 py-1 bg-accent-primary/10 text-accent-primary rounded-full text-sm"
                >
                  <span>{specialty}</span>
                  <button onClick={() => removeSpecialty(specialty)} className="hover:text-accent-primary/70">
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </CollapsibleSection>

      {/* Tratamientos */}
      <CollapsibleSection
        title="Tratamientos que Ofrezco"
        isOpen={openSections.treatments}
        onToggle={() => toggleSection('treatments')}
        onSave={saveTreatments}
        saving={sectionSaving.treatments || false}
      >
        <div className="space-y-2">
          <Label>Selecciona los tratamientos que ofreces</Label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {TREATMENTS_OPTIONS.map((treatment) => (
              <label
                key={treatment}
                className="flex items-center space-x-2 p-2 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50"
              >
                <input
                  type="checkbox"
                  checked={treatments.includes(treatment)}
                  onChange={() => toggleTreatment(treatment)}
                  className="rounded border-gray-300 text-accent-primary focus:ring-accent-primary"
                />
                <span className="text-sm">{treatment}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <Label>Agregar tratamiento personalizado</Label>
          <div className="flex gap-2">
            <Input
              value={customTreatment}
              onChange={(e) => setCustomTreatment(e.target.value)}
              placeholder="Escribe un tratamiento"
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addCustomTreatment())}
            />
            <Button onClick={addCustomTreatment} variant="outline">
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {treatments.length > 0 && (
          <div className="space-y-2">
            <Label>Tratamientos seleccionados</Label>
            <div className="flex flex-wrap gap-2">
              {treatments.map((treatment) => (
                <div
                  key={treatment}
                  className="flex items-center gap-2 px-3 py-1 bg-accent-primary/10 text-accent-primary rounded-full text-sm"
                >
                  <span>{treatment}</span>
                  <button onClick={() => removeTreatment(treatment)} className="hover:text-accent-secondary/70">
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </CollapsibleSection>

      {/* Certificaciones */}
      <CollapsibleSection
        title="Certificaciones"
        isOpen={openSections.certifications}
        onToggle={() => toggleSection('certifications')}
        onSave={saveCertifications}
        saving={sectionSaving.certifications || false}
      >
        <div className="flex justify-between items-center mb-4">
          <p className="text-sm text-gray-600">Agrega tus certificaciones profesionales</p>
          <Button onClick={addCertification} size="sm" variant="outline" rounded="full">
            <Plus className="h-4 w-4 mr-2" />
            Agregar
          </Button>
        </div>

        {certifications.length === 0 && (
          <p className="text-gray-500 text-sm">
            No has agregado certificaciones. Haz clic en "Agregar" para empezar.
          </p>
        )}
        {certifications.map((cert, index) => (
          <div key={index} className="p-4 border border-gray-200 rounded-lg space-y-4">
            <div className="flex justify-between items-start">
              <h4 className="font-medium text-gray-900">Certificación {index + 1}</h4>
              <Button
                onClick={() => removeCertification(index)}
                size="sm"
                variant="ghost"
                className="text-red-600 hover:text-red-700 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Nombre de la Certificación</Label>
                <Input
                  value={cert.name}
                  onChange={(e) => updateCertification(index, 'name', e.target.value)}
                  placeholder="Certificación en Nutrición Deportiva"
                />
              </div>
              <div className="space-y-2">
                <Label>Institución</Label>
                <Input
                  value={cert.institution}
                  onChange={(e) => updateCertification(index, 'institution', e.target.value)}
                  placeholder="International Sports Sciences Association"
                />
              </div>
              <div className="space-y-2">
                <Label>Año</Label>
                <Input
                  type="number"
                  value={cert.year}
                  onChange={(e) => updateCertification(index, 'year', parseInt(e.target.value))}
                  placeholder="2021"
                  min="1950"
                  max={new Date().getFullYear()}
                />
              </div>
            </div>
          </div>
        ))}
      </CollapsibleSection>

      {/* A Quiénes Atiendo */}
      <CollapsibleSection
        title="¿A Quiénes Atiendo?"
        isOpen={openSections.targetAudience}
        onToggle={() => toggleSection('targetAudience')}
        onSave={saveTargetAudience}
        saving={sectionSaving.targetAudience || false}
      >
        <div className="space-y-2">
          <Label>Selecciona tu público objetivo</Label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {TARGET_AUDIENCE_OPTIONS.map((audience) => (
              <label
                key={audience}
                className="flex items-center space-x-2 p-2 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50"
              >
                <input
                  type="checkbox"
                  checked={targetAudience.includes(audience)}
                  onChange={() => toggleTargetAudience(audience)}
                  className="rounded border-gray-300 text-accent-primary focus:ring-accent-primary"
                />
                <span className="text-sm">{audience}</span>
              </label>
            ))}
          </div>
        </div>

        {targetAudience.length > 0 && (
          <div className="space-y-2">
            <Label>Público objetivo seleccionado</Label>
            <div className="flex flex-wrap gap-2">
              {targetAudience.map((audience) => (
                <div
                  key={audience}
                  className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm"
                >
                  {audience}
                </div>
              ))}
            </div>
          </div>
        )}
      </CollapsibleSection>

      {/* Redes Sociales */}
      <CollapsibleSection
        title="Redes Sociales"
        isOpen={openSections.socialLinks}
        onToggle={() => toggleSection('socialLinks')}
        onSave={saveSocialLinks}
        saving={sectionSaving.socialLinks || false}
      >
        <p className="text-sm text-gray-600 mb-4">
          Agrega tus redes sociales. Solo se mostrarán las que tengan un enlace.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="instagram">Instagram</Label>
            <Input
              id="instagram"
              type="url"
              value={socialLinks.instagram || ''}
              onChange={(e) => setSocialLinks({ ...socialLinks, instagram: e.target.value })}
              placeholder="https://instagram.com/tuusuario"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="facebook">Facebook</Label>
            <Input
              id="facebook"
              type="url"
              value={socialLinks.facebook || ''}
              onChange={(e) => setSocialLinks({ ...socialLinks, facebook: e.target.value })}
              placeholder="https://facebook.com/tupagina"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="linkedin">LinkedIn</Label>
            <Input
              id="linkedin"
              type="url"
              value={socialLinks.linkedin || ''}
              onChange={(e) => setSocialLinks({ ...socialLinks, linkedin: e.target.value })}
              placeholder="https://linkedin.com/in/tuperfil"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="tiktok">TikTok</Label>
            <Input
              id="tiktok"
              type="url"
              value={socialLinks.tiktok || ''}
              onChange={(e) => setSocialLinks({ ...socialLinks, tiktok: e.target.value })}
              placeholder="https://tiktok.com/@tuusuario"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="twitter">Twitter/X</Label>
            <Input
              id="twitter"
              type="url"
              value={socialLinks.twitter || ''}
              onChange={(e) => setSocialLinks({ ...socialLinks, twitter: e.target.value })}
              placeholder="https://twitter.com/tuusuario"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="youtube">YouTube</Label>
            <Input
              id="youtube"
              type="url"
              value={socialLinks.youtube || ''}
              onChange={(e) => setSocialLinks({ ...socialLinks, youtube: e.target.value })}
              placeholder="https://youtube.com/@tucanal"
            />
          </div>
        </div>
      </CollapsibleSection>

      {/* Consultorio */}
      <CollapsibleSection
        title="Dirección del Consultorio"
        isOpen={openSections.office}
        onToggle={() => toggleSection('office')}
        onSave={saveOffice}
        saving={sectionSaving.office || false}
      >
        <div className="space-y-2">
          <Label htmlFor="office_address">Dirección</Label>
          <Textarea
            id="office_address"
            rows={3}
            value={profile.office_address || ''}
            onChange={(e) => setProfile({ ...profile, office_address: e.target.value })}
            placeholder="Calle Principal #123, Col. Centro, CP 01234, Ciudad, Estado"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="office_maps_url">Link de Google Maps</Label>
          <Input
            id="office_maps_url"
            type="url"
            value={profile.office_maps_url || ''}
            onChange={(e) => setProfile({ ...profile, office_maps_url: e.target.value })}
            placeholder="https://maps.google.com/..."
          />
          <p className="text-xs text-gray-500">
            Abre Google Maps, busca tu consultorio, haz clic en "Compartir" y pega el enlace aquí
          </p>
        </div>
      </CollapsibleSection>

      {/* Estadísticas de la Landing */}
      <CollapsibleSection
        title="Estadísticas de la Landing Page"
        isOpen={openSections.stats}
        onToggle={() => toggleSection('stats')}
        onSave={saveStats}
        saving={sectionSaving.stats || false}
      >
        <p className="text-sm text-gray-600 mb-4">
          Configura 3 estadísticas personalizadas que se mostrarán en el Hero de tu página principal
        </p>

        {/* Estadística 1 */}
        <div className="p-4 border border-gray-200 rounded-lg space-y-4">
          <h4 className="font-medium text-gray-900">Estadística 1</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="stat_1_label">Texto/Descripción</Label>
              <Input
                id="stat_1_label"
                value={profile.stat_1_label || ''}
                onChange={(e) => setProfile({ ...profile, stat_1_label: e.target.value })}
                placeholder="Clientes Satisfechos"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="stat_1_value">Número</Label>
              <Input
                id="stat_1_value"
                type="number"
                value={profile.stat_1_value || 100}
                onChange={(e) =>
                  setProfile({ ...profile, stat_1_value: parseInt(e.target.value) || 100 })
                }
                placeholder="100"
                min="0"
              />
            </div>
          </div>
          <p className="text-xs text-gray-500">
            Se mostrará como: <strong>{profile.stat_1_value || 100}+</strong>{' '}
            {profile.stat_1_label || 'Clientes Satisfechos'}
          </p>
        </div>

        {/* Estadística 2 */}
        <div className="p-4 border border-gray-200 rounded-lg space-y-4">
          <h4 className="font-medium text-gray-900">Estadística 2</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="stat_2_label">Texto/Descripción</Label>
              <Input
                id="stat_2_label"
                value={profile.stat_2_label || ''}
                onChange={(e) => setProfile({ ...profile, stat_2_label: e.target.value })}
                placeholder="Años de Experiencia"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="stat_2_value">Número</Label>
              <Input
                id="stat_2_value"
                type="number"
                value={profile.stat_2_value || 5}
                onChange={(e) =>
                  setProfile({ ...profile, stat_2_value: parseInt(e.target.value) || 5 })
                }
                placeholder="5"
                min="0"
              />
            </div>
          </div>
          <p className="text-xs text-gray-500">
            Se mostrará como: <strong>{profile.stat_2_value || 5}+</strong>{' '}
            {profile.stat_2_label || 'Años de Experiencia'}
          </p>
        </div>

        {/* Estadística 3 */}
        <div className="p-4 border border-gray-200 rounded-lg space-y-4">
          <h4 className="font-medium text-gray-900">Estadística 3</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="stat_3_label">Texto/Descripción</Label>
              <Input
                id="stat_3_label"
                value={profile.stat_3_label || ''}
                onChange={(e) => setProfile({ ...profile, stat_3_label: e.target.value })}
                placeholder="Tasa de Éxito"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="stat_3_value">Número</Label>
              <Input
                id="stat_3_value"
                type="number"
                value={profile.stat_3_value || 95}
                onChange={(e) =>
                  setProfile({ ...profile, stat_3_value: parseInt(e.target.value) || 95 })
                }
                placeholder="95"
                min="0"
              />
            </div>
          </div>
          <p className="text-xs text-gray-500">
            Se mostrará como: <strong>{profile.stat_3_value || 95}%</strong>{' '}
            {profile.stat_3_label || 'Tasa de Éxito'}
          </p>
        </div>
      </CollapsibleSection>

      {/* Plan Actual */}
      <Card>
        <CardHeader>
          <CardTitle>Plan Actual</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="p-4 bg-accent-primary/10 rounded-xl text-center">
            <p className="text-sm text-gray-600">Tu plan actual</p>
            <p className="text-2xl font-bold text-accent-primary capitalize">{profile.plan}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
