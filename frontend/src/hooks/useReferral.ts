import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../services/api';

const SESSION_KEY = 'najd_referral_agent';
const SESSION_NAME_KEY = 'najd_referral_agent_name';

/**
 * Hook لتطبيق سياسة إحالة المندوبين بدقة:
 * - التحقق من ?ref=CODE في الرابط
 * - حفظه في localStorage و sessionStorage لضمان بقائه طوال تجربة التسوق
 * - استرجاعه لإرفاقه في الطلب وقفل الحقل بحيث لا يمكن تغييره إذا دخل عبر الرابط
 */
export const useReferral = () => {
  const [searchParams] = useSearchParams();
  const [agentCode, setAgentCode] = useState<string | null>(() => {
    return localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY);
  });
  const [agentName, setAgentName] = useState<string | null>(() => {
    return localStorage.getItem(SESSION_NAME_KEY) || sessionStorage.getItem(SESSION_NAME_KEY);
  });

  useEffect(() => {
    const ref = searchParams.get('ref');
    if (ref) {
      const code = ref.trim().toUpperCase();
      // التحقق من صحة الكود مع الخادم
      api.get(`/agents/verify/${code}`)
        .then((res) => {
          if (res.data?.valid) {
            localStorage.setItem(SESSION_KEY, code);
            sessionStorage.setItem(SESSION_KEY, code);
            if (res.data.agentName) {
              localStorage.setItem(SESSION_NAME_KEY, res.data.agentName);
              sessionStorage.setItem(SESSION_NAME_KEY, res.data.agentName);
              setAgentName(res.data.agentName);
            }
            setAgentCode(code);
          } else {
            // حتى لو الكود لم يكن مسجلاً، يتم حفظه كرقم/يوزر إحالة
            localStorage.setItem(SESSION_KEY, code);
            sessionStorage.setItem(SESSION_KEY, code);
            setAgentCode(code);
          }
        })
        .catch(() => {
          localStorage.setItem(SESSION_KEY, code);
          sessionStorage.setItem(SESSION_KEY, code);
          setAgentCode(code);
        });
    }
  }, [searchParams]);

  return { agentCode, agentName, isLocked: !!agentCode };
};
