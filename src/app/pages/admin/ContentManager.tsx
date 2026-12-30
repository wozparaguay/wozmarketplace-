import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '@/app/context/AuthContext';
import { useStore } from '@/app/context/StoreContext';
import { useCountry } from '@/app/context/CountryContext';
import { AdminCountrySelector } from '@/app/components/AdminCountrySelector';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/card';
import { ArrowLeft, Save, Facebook, Instagram, Twitter, MessageCircle } from 'lucide-react';
import { toast } from 'sonner';

const ContentManager = () => {
  const { isAdmin } = useAuth();
  const { footerConfig, updateFooterConfig } = useStore();
  const { t } = useCountry();
  const navigate = useNavigate();

  const [content, setContent] = useState(footerConfig);

  useEffect(() => {
    if (!isAdmin) {
      navigate('/login');
    }
  }, [isAdmin, navigate]);

  const handleChange = (field: string, value: string) => {
    setContent(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    updateFooterConfig(content);
    toast.success(t('content.saved'));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => navigate('/admin/dashboard')}
                className="hover:bg-gray-100"
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div>
                <h1 className="text-2xl font-bold">{t('content.title')}</h1>
                <p className="text-sm text-gray-600">{t('content.subtitle')}</p>
              </div>
            </div>
            <AdminCountrySelector />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8 max-w-4xl space-y-6">
        {/* Información de Contacto */}
        <Card>
          <CardHeader>
            <CardTitle>{t('content.contact_info')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-4">
                {t('content.address')}
              </label>
              <Input
                type="text"
                placeholder={t('content.ph_address')}
                value={content.address}
                onChange={(e) => handleChange('address', e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-4">
                  {t('content.phone')}
                </label>
                <Input
                  type="tel"
                  placeholder={t('content.ph_phone')}
                  value={content.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-4">
                  {t('content.email')}
                </label>
                <Input
                  type="email"
                  value={content.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  placeholder={t('content.ph_email')}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Redes Sociales */}
        <Card>
          <CardHeader>
            <CardTitle>{t('content.social')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-4 flex items-center gap-2">
                <Facebook className="w-4 h-4 text-gray-600" />
                {t('content.facebook')}
              </label>
              <Input
                type="text"
                value={content.facebook}
                onChange={(e) => handleChange('facebook', e.target.value)}
                placeholder={t('content.ph_social')}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-4 flex items-center gap-2">
                <Instagram className="w-4 h-4 text-gray-600" />
                {t('content.instagram')}
              </label>
              <Input
                type="text"
                value={content.instagram}
                onChange={(e) => handleChange('instagram', e.target.value)}
                placeholder={t('content.ph_social')}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-4 flex items-center gap-2">
                <Twitter className="w-4 h-4 text-gray-600" />
                {t('content.twitter')}
              </label>
              <Input
                type="text"
                value={content.twitter}
                onChange={(e) => handleChange('twitter', e.target.value)}
                placeholder={t('content.ph_social')}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-4 flex items-center gap-2">
                <MessageCircle className="w-4 h-4 text-gray-600" />
                {t('content.whatsapp')}
              </label>
              <Input
                type="text"
                value={content.whatsapp}
                onChange={(e) => handleChange('whatsapp', e.target.value)}
                placeholder={t('content.ph_social')}
              />
            </div>
          </CardContent>
        </Card>

        {/* Sobre Nosotros */}
        <Card>
          <CardHeader>
            <CardTitle>{t('content.about')}</CardTitle>
          </CardHeader>
          <CardContent>
            <textarea
              value={content.aboutUs}
              onChange={(e) => handleChange('aboutUs', e.target.value)}
              rows={4}
              className="w-full px-3 py-2 border rounded-md"
              placeholder={t('content.ph_about')}
            />
          </CardContent>
        </Card>

        {/* Términos y Condiciones */}
        <Card>
          <CardHeader>
            <CardTitle>{t('content.terms')}</CardTitle>
          </CardHeader>
          <CardContent>
            <textarea
              value={content.termsAndConditions}
              onChange={(e) => handleChange('termsAndConditions', e.target.value)}
              rows={8}
              className="w-full px-3 py-2 border rounded-md"
              placeholder={t('content.ph_terms')}
            />
          </CardContent>
        </Card>

        {/* Política de Privacidad */}
        <Card>
          <CardHeader>
            <CardTitle>{t('content.privacy')}</CardTitle>
          </CardHeader>
          <CardContent>
            <textarea
              value={content.faq}
              onChange={(e) => handleChange('faq', e.target.value)}
              rows={8}
              className="w-full px-3 py-2 border rounded-md"
              placeholder={t('content.ph_privacy')}
            />
          </CardContent>
        </Card>

        {/* Save Button */}
        <div className="flex justify-end">
          <Button onClick={handleSave} className="bg-blue-600 hover:bg-blue-700">
            <Save className="w-4 h-4 mr-2" />
            {t('content.save')}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ContentManager;