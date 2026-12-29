import { supabase, supabaseAdmin } from '../lib/supabase';

const getDb = () => supabaseAdmin || supabase;

export const fetchVlabExperiments = async (subjectCodes = []) => {
  try {
    let query = getDb()
      .from('cbq_vlab_experiments')
      .select('*')
      .order('created_at', { ascending: true });
    if (Array.isArray(subjectCodes) && subjectCodes.length > 0) {
      query = query.in('subject_code', subjectCodes);
    }
    const { data, error } = await query;
    if (!error && Array.isArray(data)) return data;
  } catch (e) {
    console.warn('fetchVlabExperiments fallback:', e);
  }
  return [];
};

export const fetchVlabResults = async (subjectCodes = []) => {
  try {
    let query = getDb()
      .from('cbq_vlab_results')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(150);
    if (Array.isArray(subjectCodes) && subjectCodes.length > 0) {
      query = query.in('subject_code', subjectCodes);
    }
    const { data, error } = await query;
    if (!error && Array.isArray(data)) return data;
  } catch (e) {
    console.warn('fetchVlabResults fallback:', e);
  }
  return [];
};

export const submitVlabResult = async (payload) => {
  const { data, error } = await getDb()
    .from('cbq_vlab_results')
    .insert([{
      experiment_id: payload.experiment_id || null,
      subject_code: payload.subject_code,
      experiment_title: payload.experiment_title,
      student_name: String(payload.student_name || '').trim(),
      student_class: String(payload.student_class || '').trim().toUpperCase(),
      parameters: payload.parameters || {},
      measured_data: Array.isArray(payload.measured_data) ? payload.measured_data : [],
      student_conclusion: payload.student_conclusion || '',
      status: 'submitted'
    }])
    .select()
    .single();
  if (error) throw error;
  return data;
};

export const gradeVlabResult = async (id, teacherScore, teacherComment) => {
  const { data, error } = await getDb()
    .from('cbq_vlab_results')
    .update({
      teacher_score: teacherScore === '' || teacherScore === null ? null : Number(teacherScore),
      teacher_comment: teacherComment || '',
      status: 'graded'
    })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
};
