import { NextResponse } from 'next/server';

const SQUASH_BASE_URL = "https://demo.squashtest.org/squash/api/rest/latest";
const SQUASH_AUTH_TOKEN =
  'eyJhbGciOiJIUzUxMiJ9.eyJzdWIiOiIyIiwidXVpZCI6Ijk3YWE4NTgwLTliMDItNDJkMi1iOGIxLTMyNTYxNjhkMzNmNSIsInBlcm1pc3Npb25zIjoiUkVBRF9XUklURSIsImlhdCI6MTc1OTA4NTE2OSwiZXhwIjoxNzkwNTUzNjAwfQ.B5_E2UcHii_84vNMLbsxEdZRkNhC2weG3rZyR_-k1shKNY6Cz0enkoFgod97RbOVajSqkOUZpuyTcxC6Ma5TOA';


export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    if (!id) {
      return NextResponse.json({ error: 'Folder ID is required' }, { status: 400 });
    }

    const squashRes = await fetch(
      `${SQUASH_BASE_URL}/test-case-folders/${id}/content`,
      {
        headers: {
          'Authorization': `Bearer ${SQUASH_AUTH_TOKEN}`,
          'Accept': 'application/json',
        },
        cache: 'no-store',
      }
    );

    if (!squashRes.ok) {
      return NextResponse.json(
        { error: `Squash API error: ${squashRes.status}` },
        { status: squashRes.status }
      );
    }

    const data = await squashRes.json();
    return NextResponse.json({ data });
  } catch (err) {
    console.error('Error fetching test cases', err);
    return NextResponse.json(
      { error: 'Failed to fetch test cases' },
      { status: 500 }
    );
  }
}
