import FormActions from "../../components/FormActions";
import FormField from "../../components/FormField";
import { useForm } from "../../hooks/useForm";
import type { MemberInput } from "../../types";
import { validateMember, type MemberFormValues } from "../../utils/validation";

interface MemberFormProps {
  initial: MemberFormValues;
  submitLabel: string;
  cancelTo: string;
  onSave: (input: MemberInput) => Promise<void>;
}

export default function MemberForm(props: MemberFormProps) {
  const { values, errors, formError, submitting, setValue, handleSubmit } = useForm(
    props.initial,
    validateMember,
    (v) =>
      props.onSave({
        name: v.name.trim(),
        email: v.email.trim(),
        studentId: v.studentId.trim(),
        phone: v.phone.trim() || null, // phone is optional
      }),
  );

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      {formError && (
        <p className="alert" role="alert">
          {formError}
        </p>
      )}
      <FormField label="Name" error={errors.name} wide>
        <input value={values.name} onChange={(e) => setValue("name", e.target.value)} />
      </FormField>
      <FormField label="Email" error={errors.email} wide>
        <input type="email" value={values.email} onChange={(e) => setValue("email", e.target.value)} />
      </FormField>
      <FormField label="Student ID" error={errors.studentId}>
        <input value={values.studentId} onChange={(e) => setValue("studentId", e.target.value)} />
      </FormField>
      <FormField label="Phone (optional)" error={errors.phone}>
        <input type="tel" value={values.phone} onChange={(e) => setValue("phone", e.target.value)} />
      </FormField>
      <FormActions submitting={submitting} submitLabel={props.submitLabel} cancelTo={props.cancelTo} />
    </form>
  );
}
