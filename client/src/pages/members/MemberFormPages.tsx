import { useCallback } from "react";
import { useNavigate, useParams } from "react-router";
import { membersApi } from "../../api";
import PageHeader from "../../components/PageHeader";
import { AsyncContent } from "../../components/States";
import { useFetch } from "../../hooks/useFetch";
import MemberForm from "./MemberForm";

const emptyMember = { name: "", email: "", studentId: "", phone: "" };

export function NewMember() {
  const navigate = useNavigate();

  return (
    <>
      <PageHeader title="Add member" back={{ to: "/members", label: "All members" }} />
      <MemberForm
        initial={emptyMember}
        submitLabel="Create member"
        cancelTo="/members"
        onSave={async (input) => {
          const member = await membersApi.create(input);
          navigate(`/members/${member.id}`);
        }}
      />
    </>
  );
}

export function EditMember() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const load = useCallback(() => membersApi.get(id), [id]);
  const result = useFetch(load);

  return (
    <>
      {/* The name is not known until the member has loaded. */}
      <PageHeader
        title="Edit member"
        back={{ to: `/members/${id}`, label: result.data?.name ?? "Member" }}
      />
      <AsyncContent {...result}>
        {(member) => (
          <MemberForm
            key={member.id}
            initial={{
              name: member.name,
              email: member.email,
              studentId: member.studentId,
              phone: member.phone ?? "",
            }}
            submitLabel="Save changes"
            cancelTo={`/members/${member.id}`}
            onSave={async (input) => {
              await membersApi.update(member.id, input);
              navigate(`/members/${member.id}`);
            }}
          />
        )}
      </AsyncContent>
    </>
  );
}
