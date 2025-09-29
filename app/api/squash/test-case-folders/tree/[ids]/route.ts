import { NextRequest, NextResponse } from 'next/server';

const SQUASH_BASE_URL = 'https://demo.squashtest.org/squash/api/rest/latest';
const SQUASH_AUTH_TOKEN =
  'eyJhbGciOiJIUzUxMiJ9.eyJzdWIiOiIyIiwidXVpZCI6Ijk3YWE4NTgwLTliMDItNDJkMi1iOGIxLTMyNTYxNjhkMzNmNSIsInBlcm1pc3Npb25zIjoiUkVBRF9XUklURSIsImlhdCI6MTc1OTA4NTE2OSwiZXhwIjoxNzkwNTUzNjAwfQ.B5_E2UcHii_84vNMLbsxEdZRkNhC2weG3rZyR_-k1shKNY6Cz0enkoFgod97RbOVajSqkOUZpuyTcxC6Ma5TOA';

export async function GET(
  request: NextRequest,
  { params }: { params: { ids: string } }
) {
  try {
    const { ids } = params; // e.g. "1" or "1,2"

    if (!ids) {
      return NextResponse.json(
        { error: 'Missing required path parameter: ids' },
        { status: 400 }
      );
    }

    const response = await fetch(
      `${SQUASH_BASE_URL}/test-case-folders/tree/${ids}`,
      {
        headers: {
          Authorization: `Bearer ${SQUASH_AUTH_TOKEN}`,
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const squashData = await response.json();

    // ✅ Normalize into consistent format
    const data = {
      data: squashData || [],
    };

    return NextResponse.json(data);
  } catch (error) {
    console.error('Error fetching test case folders:', error);
    return NextResponse.json(
      { error: 'Failed to fetch test case folders' },
      { status: 500 }
    );
  }
}
