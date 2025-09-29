// src/app/api/squash/test-cases/[testCaseId]/steps/route.ts
import { NextRequest, NextResponse } from 'next/server';

const SQUASH_BASE_URL = "https://demo.squashtest.org/squash/api/rest/latest";
const SQUASH_AUTH_TOKEN =
  'eyJhbGciOiJIUzUxMiJ9.eyJzdWIiOiIyIiwidXVpZCI6Ijk3YWE4NTgwLTliMDItNDJkMi1iOGIxLTMyNTYxNjhkMzNmNSIsInBlcm1pc3Npb25zIjoiUkVBRF9XUklURSIsImlhdCI6MTc1OTA4NTE2OSwiZXhwIjoxNzkwNTUzNjAwfQ.B5_E2UcHii_84vNMLbsxEdZRkNhC2weG3rZyR_-k1shKNY6Cz0enkoFgod97RbOVajSqkOUZpuyTcxC6Ma5TOA';


export async function GET(
  _req: NextRequest,
  { params }: { params: { testCaseId: string } }
) {
  try {
    const { testCaseId } = params;
    if (!testCaseId) {
      return NextResponse.json({ error: 'Missing testCaseId' }, { status: 400 });
    }

    const headers: Record<string, string> = { Accept: 'application/json' };
    if (SQUASH_AUTH_TOKEN) headers['Authorization'] = `Bearer ${SQUASH_AUTH_TOKEN}`;

    const stepsUrl = `${SQUASH_BASE_URL}/test-cases/${testCaseId}/steps`;
    const stepsRes = await fetch(stepsUrl, { headers, cache: 'no-store' });

    if (!stepsRes.ok) {
      return NextResponse.json(
        { error: 'Squash API error', status: stepsRes.status },
        { status: stepsRes.status }
      );
    }

    const steps = await stepsRes.json();
    return NextResponse.json(steps);
  } catch (err) {
    console.error('Error in steps route:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
