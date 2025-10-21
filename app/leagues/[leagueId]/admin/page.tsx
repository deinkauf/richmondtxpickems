'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

type Member = {
  id: string
  userId: string
  totalPoints: number
  totalCorrectPicks: number
  totalPicks: number
  user: {
    id: string
    username: string
    email: string
  }
}

type Invite = {
  id: string
  email: string
  inviteCode: string
  expiresAt: string
  usedByUserId: string | null
  createdAt: string
  usedByUser: {
    username: string
  } | null
}

type League = {
  id: string
  name: string
  seasonYear: number
  isActive: boolean
  commissionerId: string
  commissioner: {
    username: string
  }
  members: Member[]
  _count: {
    members: number
  }
}

export default function LeagueAdminPage({
  params,
}: {
  params: { leagueId: string }
}) {
  const router = useRouter()
  const [league, setLeague] = useState<League | null>(null)
  const [invites, setInvites] = useState<Invite[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [creatingInvite, setCreatingInvite] = useState(false)
  const [copiedCode, setCopiedCode] = useState<string | null>(null)

  useEffect(() => {
    async function fetchData() {
      try {
        const [leagueRes, invitesRes] = await Promise.all([
          fetch(`/api/leagues/${params.leagueId}`),
          fetch(`/api/leagues/${params.leagueId}/invites`),
        ])

        if (!leagueRes.ok) {
          setError('Failed to load league')
          return
        }

        const leagueData = await leagueRes.json()
        setLeague(leagueData.league)

        if (invitesRes.ok) {
          const invitesData = await invitesRes.json()
          setInvites(invitesData.invites)
        }
      } catch (err) {
        setError('Failed to load data')
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [params.leagueId])

  async function createInvite() {
    setCreatingInvite(true)
    setError('')

    try {
      const response = await fetch(`/api/leagues/${params.leagueId}/invites`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          expiresInDays: 7,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || 'Failed to create invite')
        return
      }

      setInvites([data.invite, ...invites])
    } catch (err) {
      setError('Something went wrong')
    } finally {
      setCreatingInvite(false)
    }
  }

  function copyInviteLink(inviteCode: string) {
    const url = `${window.location.origin}/join/${inviteCode}`
    navigator.clipboard.writeText(url)
    setCopiedCode(inviteCode)
    setTimeout(() => setCopiedCode(null), 2000)
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <p>Loading...</p>
      </div>
    )
  }

  if (error || !league) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card>
          <CardContent className="py-8">
            <p className="text-center text-destructive">{error || 'League not found'}</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-muted-foreground">{league.name}</p>
        </div>
        <Link href={`/leagues/${params.leagueId}`}>
          <Button variant="outline">Back to League</Button>
        </Link>
      </div>

      <div className="grid gap-6 mb-6 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Members</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{league._count.members}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Invites Sent</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{invites.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Status</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-semibold">
              {league.isActive ? 'Active' : 'Inactive'}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Invite Members</CardTitle>
            <CardDescription>
              Generate invite links to share with new members
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Button
                onClick={createInvite}
                disabled={creatingInvite}
                className="w-full"
              >
                {creatingInvite ? 'Creating...' : 'Generate New Invite Link'}
              </Button>

              <div className="space-y-2">
                <Label>Recent Invites</Label>
                {invites.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    No invites created yet
                  </p>
                ) : (
                  <div className="space-y-2">
                    {invites.slice(0, 5).map((invite) => (
                      <div
                        key={invite.id}
                        className="flex items-center gap-2 p-2 border rounded"
                      >
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-mono truncate">
                            {invite.inviteCode}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {invite.usedByUserId ? (
                              <span>
                                Used by {invite.usedByUser?.username}
                              </span>
                            ) : (
                              <span>
                                Expires{' '}
                                {new Date(invite.expiresAt).toLocaleDateString()}
                              </span>
                            )}
                          </p>
                        </div>
                        {!invite.usedByUserId && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => copyInviteLink(invite.inviteCode)}
                          >
                            {copiedCode === invite.inviteCode
                              ? 'Copied!'
                              : 'Copy Link'}
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>League Settings</CardTitle>
            <CardDescription>
              Update league configuration (coming in Phase 3)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Game selection, league settings, and other admin features will be
              available in Phase 3
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Members ({league.members.length})</CardTitle>
          <CardDescription>View and manage league members</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {league.members.map((member) => (
              <div
                key={member.id}
                className="flex items-center justify-between p-3 border rounded"
              >
                <div>
                  <p className="font-medium">{member.user.username}</p>
                  <p className="text-sm text-muted-foreground">
                    {member.user.email}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold">
                    {member.totalPoints} pts
                  </p>
                  {member.userId === league.commissionerId && (
                    <p className="text-xs text-muted-foreground">
                      Commissioner
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
