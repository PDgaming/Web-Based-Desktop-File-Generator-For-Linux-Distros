export type DesktopFileFormat = {
	Name: string;
	GenericName?: string;
	Comment?: string;
	Version?: string;
	Path?: string;
	Exec: string;
	Icon?: string;
	Terminal?: boolean;
	Type?: 'Application' | 'Link' | 'Directory';
};
