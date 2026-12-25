import Layout from '../components/Layout';
import ResumenAcademico from '../components/ResumenAcademico';
import Dashboard from './Dashboard';

const PREVIEW_USER = {
  id: 'preview-ana',
  nombre: 'Ana Martínez',
  email: 'ana.martinez@example.com',
  matricula: 'CM-2026-0142',
  rol: 'alumno',
  estado: 'Activo',
  mailClassroom: 'ana.martinez@alumnos.certificacionmontessori.com',
  passwordClassroom: 'Montessori2026!',
  folioCertificado: 'CM-2026-0142',
  codigoVerificacion: 'AMM-2026',
  fechaGraduacion: null,
};

const REGISTROS = [
  ['Taller', 'Filosofía Montessori', 10],
  ['Taller', 'Psicología educativa', '9.5'],
  ['Taller', 'Métodos de observación', '1'],
  ['Taller', 'Neuroeducación', 0],
  ['Casa de Niños', 'Desarrollo del lenguaje y preparación para la lectoescritura', 8],
].map(([nivel, materia, calificacion], id) => ({ id, nivel, materia, calificacion }));

const DesignPreview = () => (
  <Layout previewUserData={PREVIEW_USER}>
    {new URLSearchParams(window.location.search).has('notas')
      ? <ResumenAcademico registros={REGISTROS} />
      : <Dashboard previewUserData={PREVIEW_USER} previewMode />}
  </Layout>
);

export default DesignPreview;
