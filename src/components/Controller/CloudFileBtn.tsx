import { graphql } from "@octokit/graphql";
import { useContext, useEffect, useState } from "react"
import { AlphaTabValueCtx } from "../../AlphaTabCtx"
import { Box, Breadcrumbs, Divider, Drawer, IconButton, Link, Stack } from "@mui/material"
import { RichTreeView } from "@mui/x-tree-view";
import CloudIcon from '@mui/icons-material/Cloud';


interface Props { }

interface TreeViewItem {
    id: string
    label: string
    children: TreeViewItem[] | undefined
}

const CloudFileBtn = (_props: Props) => {

    const alphaTabApi = useContext(AlphaTabValueCtx)
    const [isOpen, setIsOpen] = useState<boolean>(false)
    const [treeViewItems, setTreeViewItems] = useState<Array<TreeViewItem>>([])
    const [syncTrigger, setSyncTrigger] = useState<boolean>(false)

    const sync = async (): Promise<Array<TreeViewItem>> => {

        const musicians = (await graphql(
            `query getFiles($owner: String!, $repo: String!) {
                repository(owner: $owner, name: $repo)
                {
                    object(expression: "HEAD:") 
                    {
                        ... on Tree 
                        {
                            entries 
                            {
                                type
                                name
                                extension
                            }
                        }
                    }
                }
            }`,
            {
                owner: import.meta.env.VITE_OWNER,
                repo: import.meta.env.VITE_REPO,
                headers: {
                    authorization: `token ${import.meta.env.VITE_TOKEN}`,
                },
            },
        ) as { repository: { object: { entries: any[] } } }).repository.object.entries.filter((entry: any) => {
            return entry.type === "tree"
        }).map((entry: any) => entry.name)

        console.log(musicians)

        const songs = await Promise.all(musicians.map(async (musician: string) => {
            return (await graphql(
                `query getFiles($owner: String!, $repo: String!) {
                    repository(owner: $owner, name: $repo)
                    {
                        object(expression: "HEAD:${musician}") 
                        {
                            ... on Tree 
                            {
                                entries 
                                {
                                    type
                                    name
                                    extension
                                }
                            }
                        }
                    }
                }`,
                {
                    owner: import.meta.env.VITE_OWNER,
                    repo: import.meta.env.VITE_REPO,
                    headers: {
                        authorization: `token ${import.meta.env.VITE_TOKEN}`,
                    },
                },
            ) as { repository: { object: { entries: any[] } } }).repository.object.entries.filter((entry: any) => {
                return entry.type === "blob" && entry.extension === ".gp";
            }).map((entry: any) => entry.name)
        }))

        console.log(songs)

        let result: TreeViewItem[] = []

        for (let i = 0; i < musicians.length; i++) {
            const musician = musicians[i]
            const songNames = songs[i]
            result.push({
                id: `dir:${musician}`,
                label: musician,
                children: songNames.map((songName: string) => {
                    return {
                        id: `https://raw.githubusercontent.com/${import.meta.env.VITE_OWNER}/${import.meta.env.VITE_REPO}/HEAD/${musician}/${songName}`,
                        label: songName,
                        children: undefined
                    }
                })
            })
        }

        console.log(result)

        return Promise.all(result)

    }

    useEffect(() => {
        graphql.defaults({
            headers: {
                authorization: `token ${import.meta.env.VITE_TOKEN}`,
            },
        })
    }, [])

    useEffect(() => {
        (async () => { setTreeViewItems(await sync()) })()
    }, [syncTrigger])

    return <>
        <IconButton size="large" color="inherit" onClick={() => { setIsOpen(true); setSyncTrigger(!syncTrigger) }}>
            <CloudIcon />
        </IconButton>
        <Drawer anchor="left" open={isOpen} onClose={() => { setIsOpen(false) }}>
            <div>
                <Stack direction="row" alignItems="center" justifyContent="flex-start" component="span" padding="12px 24px">
                    <Breadcrumbs separator=">">
                        <Link underline="hover" color="inherit" href="https://github.com">Github</Link>
                        <Link underline="hover" color="inherit" href={`https://github.com/${import.meta.env.VITE_OWNER}`}>{import.meta.env.VITE_OWNER}</Link>
                        <Link underline="hover" color="inherit" href={`https://github.com/${import.meta.env.VITE_OWNER}/${import.meta.env.VITE_REPO}`}>{import.meta.env.VITE_REPO}</Link>
                    </Breadcrumbs>
                </Stack>
            </div>
            <Divider></Divider>
            <Box sx={{ minWidth: "480px" }}>
                <RichTreeView items={treeViewItems} sx={{ height: 'fit-content', flexGrow: 1, overflowY: 'auto', padding: "12px" }}
                    onItemClick={async (_event, itemId) => {
                        if (!itemId.startsWith("dir:")) {
                            alphaTabApi?.load(itemId, [0])
                        }
                    }}
                />
            </Box>
        </Drawer>
    </>
}

export default CloudFileBtn
